# Garfo

App Android que mede o rosto, entende a rotina e o fio, recomenda cortes, simula e explica
o motivo com desenhos. Versão 0.1.

## Gerar o APK pelo GitHub (dá para fazer sem instalar nada)

1. Crie um repositório no GitHub e envie todos os arquivos desta pasta, inclusive a pasta
   escondida `.github`.
2. Abra a aba **Actions**. A tarefa **Gerar APK** começa sozinha.
3. Quando terminar, abra a tarefa e baixe **garfo-apk**. Dentro do zip está o `app-debug.apk`.
4. Abra o APK no celular e permita a instalação.

## Gerar pelo Android Studio

Abra esta pasta, espere sincronizar e toque em **Run**. A primeira montagem precisa de
internet para baixar os modelos de visão e a fonte.

## Pastas

- `app/src/main/assets/www`: telas, desenhos e o cérebro do app (JavaScript puro)
- `app/src/main/java/br/com/garfo`: casca Android, câmera e detecção de rosto (Kotlin)
- `testes`: testes do cérebro, com `npm test`
- `docs/ALGORITMO.md`: como as classificações funcionam e o que falta validar
- `ferramentas/previa.py`: junta tudo em um HTML para testar no navegador

## Privacidade

O app não tem permissão de internet. Foto e respostas ficam só no aparelho, fora da cópia
de segurança, e dá para apagar tudo em Perfil.
