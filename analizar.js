#!/usr/bin/env node
import { parseArgs, styleText } from 'node:util';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { cwd } from 'node:process';

const usage = `
Uso: node analizar.js --file <ruta> [--output <ruta>]

Opciones:
  -f, --file    Ruta del archivo de texto a analizar (obligatorio)
  -o, --output  Ruta del archivo donde guardar el resumen (opcional)
  -h, --help    Muestra este mensaje de uso y finaliza
`;

let args;
try {
  args = parseArgs({
    options: {
      file:   { type: 'string',  short: 'f' },
      output: { type: 'string',  short: 'o' },
      help:   { type: 'boolean', short: 'h' },
    },
  });
} catch (err) {
  console.error(styleText('red', `Error de argumentos: ${err.message}`));
  console.log(usage);
  process.exit(0);
}

const { file, output, help } = args.values;

if (help || !file) {
  console.log(usage);
  process.exit(0);
}

try {
  const [contenido, metadata] = await Promise.all([
    readFile(file, 'utf-8'),
    stat(file),
  ]);

  const lineas     = contenido.split('\n').length;
  const palabras   = contenido.trim() === '' ? 0 : contenido.trim().split(/\s+/).length;
  const caracteres = contenido.length;

  const tamano     = formatBytes(metadata.size);
  const modificado = metadata.mtime.toLocaleString('es-GT');

  console.log(styleText('cyan',    `Directorio actual: ${cwd()}`));
  console.log(styleText('cyan',    `Archivo analizado: ${file}`));
  console.log(styleText('white',   `Tamaño:     ${tamano}`));
  console.log(styleText('white',   `Modificado: ${modificado}`));
  console.log(styleText('green',   `Líneas:     ${lineas}`));
  console.log(styleText('yellow',  `Palabras:   ${palabras}`));
  console.log(styleText('magenta', `Caracteres: ${caracteres}`));

  if (output) {
    const resumen =
      `Directorio actual: ${cwd()}\n` +
      `Archivo analizado: ${file}\n` +
      `Tamaño:     ${tamano}\n` +
      `Modificado: ${modificado}\n` +
      `Líneas:     ${lineas}\n` +
      `Palabras:   ${palabras}\n` +
      `Caracteres: ${caracteres}\n`;

    await writeFile(output, resumen, 'utf-8');
    console.log(styleText('blue', `Resumen guardado en: ${output}`));
  }
} catch (err) {
  console.error(styleText('red', `Error: ${err.message}`));
  process.exit(1);
}

function formatBytes(bytes) {
  const unidades = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (bytes >= 1024 && i < unidades.length - 1) {
    bytes /= 1024;
    i++;
  }
  return `${bytes.toFixed(1)} ${unidades[i]}`;
}
