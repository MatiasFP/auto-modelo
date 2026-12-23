# auto-modelo

Un mod para Claude Code (en español) que elige solo el modelo según lo difícil que sea tu pedido:
Haiku para lo fácil, Sonnet para el trabajo normal y Opus para lo difícil.

- Panel "Modelos en uso" junto al chat, con monitos animados por modelo y una mascota que reacciona.
- Muestra el ahorro estimado de tokens frente a usar solo Opus.
- Usa siempre la versión más nueva de cada modelo que conozca tu Claude Code.

## Instalar

```bash
claude plugin marketplace add MatiasFP/auto-modelo
claude plugin install auto-modelo@auto-modelo
```

Después escribe `/automodelo` en el chat para abrir el panel.

## Comandos

Mira [LEEME.md](LEEME.md) para la lista completa de comandos y cómo cambiar los criterios.
