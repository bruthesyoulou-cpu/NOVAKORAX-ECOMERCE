import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { sanitize } from '@/utils/sanitizer';

const uploadUrlSchema = z.object({
  filename: z.string()
    .min(1, { message: "Le nom du fichier est requis." })
    .max(255, { message: "Le nom du fichier est trop long." })
    .trim(),
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime'], {
    errorMap: () => ({ message: "Type de fichier non supporté (JPEG, PNG, WEBP, MP4)." })
  }),
  folder: z.enum(['avatars', 'banners', 'products']).default('avatars'),
});

// Initialisation du client Supabase pour vérifier l'authentification côté serveur
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Initialisation du client S3
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'eu-west-3',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock-access-key',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock-secret-key',
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || 'novakorax-storage-bucket';

export async function POST(req: Request) {
  try {
    // 1. Authentification de l'utilisateur
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Authorization header manquant.' }, { status: 401 });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json({ error: 'Utilisateur non authentifié ou token invalide.' }, { status: 401 });
    }

    // 2. Récupération, sanitisation et validation des paramètres
    const body = await req.json();
    const sanitizedBody = sanitize(body);

    const validationResult = uploadUrlSchema.safeParse(sanitizedBody);
    if (!validationResult.success) {
      return NextResponse.json({ error: validationResult.error.errors[0].message }, { status: 400 });
    }

    const { filename, contentType, folder } = validationResult.data;

    // 3. Génération de la clé S3 unique
    const cleanFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `profiles/${user.id}/${folder}/${Date.now()}_${cleanFilename}`;

    // 4. Génération de l'URL signée de dépôt (PUT)
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3Client, command, {
      expiresIn: 600, // Valide pendant 10 minutes
    });

    // URL finale publique de l'image (une fois uploadée)
    const fileUrl = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'eu-west-3'}.amazonaws.com/${key}`;

    return NextResponse.json({
      uploadUrl,
      fileUrl,
      key,
    });
  } catch (error: any) {
    console.error('Erreur lors de la génération de la presigned URL S3:', error);
    return NextResponse.json({ error: 'Erreur interne du serveur.' }, { status: 500 });
  }
}
