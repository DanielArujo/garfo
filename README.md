# Garfo

App Android que mede o rosto, entende a rotina e o fio, recomenda cortes, simula e explica
o motivo com desenhos. Versão 0.1.

## Baixar o APK

Cada envio para a `main` monta o app sozinho. O mais recente fica em
[Releases](../../releases/latest): baixe o `garfo.apk` no celular e abra para instalar.
Se a montagem falhar, aparece um aviso em **Issues** com o erro.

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
