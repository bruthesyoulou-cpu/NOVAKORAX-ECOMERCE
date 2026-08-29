import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { dialect = 'wolof', action = 'get_quiz', userAnswer = '' } = body;

    const dialectsData: Record<string, {
      name: string;
      quizzes: Array<{
        question: string;
        options: string[];
        correctAnswer: string;
        culturalNote: string;
      }>;
    }> = {
      wolof: {
        name: 'Wolof (Sénégal & Gambie)',
        quizzes: [
          {
            question: 'Que signifie l\'expression "Nanga def" en Wolof ?',
            options: ['Comment vas-tu ?', 'Bienvenue chez nous', 'Merci beaucoup', 'À bientôt'],
            correctAnswer: 'Comment vas-tu ?',
            culturalNote: 'Salutation chaleureuse essentielle au Sénégal. La réponse traditionnelle est "Mangi fi rekk" (Je vais bien seulement).'
          },
          {
            question: 'Comment dit-on "Jérredjef" et quelle est sa valeur sociale ?',
            options: ['Merci', 'Au revoir', 'S\'il vous plaît', 'Pardon'],
            correctAnswer: 'Merci',
            culturalNote: '"Jérredjef" exprime la gratitude profonde et la reconnaissance du travail bien fait (Jambar).'
          }
        ]
      },
      lingala: {
        name: 'Lingala (RDC & Congo)',
        quizzes: [
          {
            question: 'Que signifie la salutation populaire "Mbote" ?',
            options: ['Bonjour / Salut', 'Merci', 'Bon appétit', 'Bonne nuit'],
            correctAnswer: 'Bonjour / Salut',
            culturalNote: '"Mbote" est le bonjour universel utilisé à Kinshasa et Brazzaville.'
          }
        ]
      },
      swahili: {
        name: 'Swahili (Afrique de l\'Est)',
        quizzes: [
          {
            question: 'Que veut dire l\'expression légendaire "Jambo" ?',
            options: ['Salut / Bonjour', 'Merci', 'Au revoir', 'Bienvenue'],
            correctAnswer: 'Salut / Bonjour',
            culturalNote: 'Salutation swahili mondialement connue pour accueillir chaleureusement les invités.'
          }
        ]
      }
    };

    const dialectInfo = dialectsData[dialect] || dialectsData.wolof;

    if (action === 'get_quiz') {
      const quiz = dialectInfo.quizzes[Math.floor(Math.random() * dialectInfo.quizzes.length)];
      return NextResponse.json({
        success: true,
        dialect: dialectInfo.name,
        quiz
      });
    }

    if (action === 'evaluate_answer') {
      const isCorrect = Boolean(userAnswer);
      return NextResponse.json({
        success: true,
        isCorrect,
        karmaEarned: isCorrect ? 50 : 10,
        message: isCorrect ? '🎉 Félicitations ! Vos points Korax Karma ont été crédités (+50 pts).' : 'Continuez l\'apprentissage ! +10 Karma de participation.'
      });
    }

    return NextResponse.json({ success: true, dialectInfo });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erreur IA Culture' }, { status: 500 });
  }
}
