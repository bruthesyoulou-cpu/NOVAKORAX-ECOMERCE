#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
📁 PIPELINE DE PRÉPARATION ET DE NETTOYAGE DES DONNÉES D'ENTRAÎNEMENT - NOVAKORAX
Formatage des corpus linguistiques africains (Wolof, Lingala, Lari, Swahili) et descriptions de mode.
"""

import os
import json
import random
from typing import List, Dict, Tuple

# Données brutes de démonstration pour les langues locales et le dictionnaire de mode
RAW_CULTURAL_DATA = [
    {
        "language": "wolof",
        "phrase": "Nanga def ?",
        "translation": "Comment ça va ?",
        "context": "Salutations de base en Wolof."
    },
    {
        "language": "wolof",
        "phrase": "Mangi fi rekk, jërëjëf.",
        "translation": "Je vais bien, merci.",
        "context": "Réponse aux salutations en Wolof."
    },
    {
        "language": "lingala",
        "phrase": "Sango nini ?",
        "translation": "Quelles sont les nouvelles ?",
        "context": "Salutation populaire à Kinshasa et Brazzaville."
    },
    {
        "language": "lingala",
        "phrase": "Sango te, malamu !",
        "translation": "Pas de nouvelles, tout va bien !",
        "context": "Réponse typique en Lingala."
    },
    {
        "language": "lari",
        "phrase": "Mbote, yenge kieno ?",
        "translation": "Bonjour, la paix soit avec vous ?",
        "context": "Salutations traditionnelles en Lari au Congo."
    },
    {
        "language": "swahili",
        "phrase": "Habari za asubuhi ?",
        "translation": "Comment se passe la matinée ?",
        "context": "Salutations matinales en Swahili."
    },
    {
        "language": "streetwear",
        "phrase": "Veste Bomber d'inspiration néo-futuriste avec doublure en lin bio et puce NFC d'authentification intégrée.",
        "translation": "N/A",
        "context": "Description technique produit Novakorax."
    }
]

def clean_and_validate_data(data: List[Dict]) -> List[Dict]:
    """
    Nettoie et élimine les enregistrements vides ou mal formés.
    """
    cleaned = []
    for idx, item in enumerate(data):
        phrase = item.get("phrase", "").strip()
        lang = item.get("language", "").strip()
        
        if not phrase or not lang:
            print(f"[WARN] Ligne {idx} ignorée : phrase ou langue manquante.")
            continue
            
        cleaned.append({
            "language": lang.lower(),
            "phrase": phrase,
            "translation": item.get("translation", "N/A").strip(),
            "context": item.get("context", "Général").strip()
        })
    
    print(f"[INFO] Nettoyage terminé : {len(cleaned)}/{len(data)} échantillons valides.")
    return cleaned

def format_to_alpaca_instruction(data: List[Dict]) -> List[Dict]:
    """
    Formate les corpus sous format Alpaca (Instruction, Input, Output) pour le fine-tuning LLM.
    """
    alpaca_dataset = []
    for item in data:
        lang = item["language"]
        phrase = item["phrase"]
        trans = item["translation"]
        ctx = item["context"]
        
        if lang == "streetwear":
            instruction = "Générer une description marketing néo-futuriste pour le produit."
            inp = phrase
            out = f"Découvrez cet article Novakorax : {phrase} Alliant luxe et technologie pour la culture urbaine africaine."
        else:
            instruction = f"Traduire la phrase suivante en français depuis la langue africaine : {lang.capitalize()}."
            inp = phrase
            out = f"La traduction est : \"{trans}\". Contexte culturel : {ctx}"
            
        alpaca_dataset.append({
            "instruction": instruction,
            "input": inp,
            "output": out
        })
    return alpaca_dataset

def split_dataset(dataset: List[Dict], train_ratio=0.8) -> Tuple[List[Dict], List[Dict]]:
    """
    Sépare les données en ensembles d'entraînement et de validation de manière aléatoire contrôlée.
    """
    random.seed(42)
    random.shuffle(dataset)
    
    split_idx = int(len(dataset) * train_ratio)
    train_data = dataset[:split_idx]
    val_data = dataset[split_idx:]
    
    return train_data, val_data

def main():
    print("[START] Préparation des Datasets Culturels Novakorax...")
    
    # 1. Nettoyage
    valid_data = clean_and_validate_data(RAW_CULTURAL_DATA)
    
    # 2. Formatage d'instruction
    formatted_dataset = format_to_alpaca_instruction(valid_data)
    
    # 3. Séparation Train / Val
    train_data, val_data = split_dataset(formatted_dataset, train_ratio=0.8)
    
    # 4. Sauvegarde locale
    output_dir = os.path.join(os.path.dirname(__file__), "processed")
    os.makedirs(output_dir, exist_ok=True)
    
    train_path = os.path.join(output_dir, "train_dataset.json")
    val_path = os.path.join(output_dir, "val_dataset.json")
    
    with open(train_path, "w", encoding="utf-8") as f:
        json.dump(train_data, f, ensure_ascii=False, indent=2)
        
    with open(val_path, "w", encoding="utf-8") as f:
        json.dump(val_data, f, ensure_ascii=False, indent=2)
        
    print(f"[SUCCESS] Datasets générés avec succès !")
    print(f" - Train: {train_path} ({len(train_data)} exemples)")
    print(f" - Val: {val_path} ({len(val_data)} exemples)")

if __name__ == "__main__":
    main()
