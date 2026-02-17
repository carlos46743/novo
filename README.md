
# Estudo Bíblico Diário ✝️

Este é um aplicativo de Estudo Bíblico Progressivo (PWA) moderno, desenvolvido com React e impulsionado pela inteligência artificial Gemini da Google.

## Como publicar na Vercel

1.  Crie um novo projeto na [Vercel](https://vercel.com).
2.  Importe este repositório.
3.  **Importante**: Vá em *Settings* > *Environment Variables* e adicione:
    *   **Key**: `API_KEY`
    *   **Value**: *Sua chave da API do Google AI Studio* (Obtenha em [aistudio.google.com](https://aistudio.google.com))
4.  Clique em **Deploy**.

## Funcionalidades
- **Devocional Diário**: Gerado por IA todas as manhãs.
- **Áudio Imersivo**: Escute o estudo com vozes naturais.
- **Quiz Bíblico**: Teste seus conhecimentos.
- **PWA**: Instale no seu Android ou iPhone como um app nativo.
- **Offline**: Funciona mesmo sem conexão estável.

## Estrutura do Projeto
- `index.html`: Ponto de entrada com Import Maps.
- `App.tsx`: Lógica principal e roteamento.
- `geminiService.ts`: Integração com os modelos Gemini 3 Flash e TTS.
- `sw.js`: Service Worker para suporte offline.
