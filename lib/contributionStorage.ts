
import "server-only";

import { put, del } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

// Configuration des photographies

const MAX_FILE_SIZE = 3 * 1024 * 1024;

const MAX_IMAGE_PIXELS = 40_000_000;

const MAX_IMAGE_DIMENSION = 1600;

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const ALLOWED_FORMATS = [
  "jpeg",
  "png",
  "webp",
];

// Type retourné après enregistrement

export type StoredContributionPhoto = {
  filename: string;
  blobPathname: string;
  mimeType: string;
  filesize: number;
  width: number;
  height: number;
};

// Erreurs de validation

export class PhotoValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PhotoValidationError";
  }
}

// Récupération du token privé

function getStorageToken(): string {
  const token =
    process.env.CONTRIBUTION_BLOB_READ_WRITE_TOKEN;

  if (!token) {
    throw new Error(
      "Le stockage privé des contributions n'est pas configuré."
    );
  }

  return token;
}

// Vérification initiale du fichier

function validateFile(file: File): void {
  if (!file || file.size === 0) {
    throw new PhotoValidationError(
      "Aucune photographie valide n'a été sélectionnée."
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new PhotoValidationError(
      "La photographie ne doit pas dépasser 3 Mo."
    );
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new PhotoValidationError(
      "Seuls les formats JPEG, PNG et WebP sont autorisés."
    );
  }
}

// Traitement et optimisation de la photographie

async function optimizePhoto(file: File) {
  validateFile(file);

  const buffer = Buffer.from(
    await file.arrayBuffer()
  );

  try {
    const image = sharp(buffer, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      failOn: "error",
    });

    const metadata = await image.metadata();

    // Vérification du véritable format de l'image

    if (
      !metadata.format ||
      !ALLOWED_FORMATS.includes(metadata.format)
    ) {
      throw new PhotoValidationError(
        "Le contenu du fichier ne correspond pas à un format d'image autorisé."
      );
    }

    if (!metadata.width || !metadata.height) {
      throw new PhotoValidationError(
        "Les dimensions de la photographie sont invalides."
      );
    }

    // Refus des images animées

    if ((metadata.pages ?? 1) > 1) {
      throw new PhotoValidationError(
        "Les images animées ne sont pas autorisées."
      );
    }

    // Rotation automatique, redimensionnement
    // et conversion en WebP.
    // Sharp supprime les métadonnées par défaut.

    const { data, info } = await image
      .rotate()
      .resize({
        width: MAX_IMAGE_DIMENSION,
        height: MAX_IMAGE_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 85,
      })
      .toBuffer({
        resolveWithObject: true,
      });

    return {
      buffer: data,
      width: info.width,
      height: info.height,
      filesize: data.length,
      mimeType: "image/webp",
    };

  } catch (error) {
    if (error instanceof PhotoValidationError) {
      throw error;
    }

    throw new PhotoValidationError(
      "La photographie est illisible, endommagée ou trop volumineuse."
    );
  }
}

// Enregistrement dans Vercel Blob privé

export async function storeContributionPhoto(
  file: File
): Promise<StoredContributionPhoto> {
  const token = getStorageToken();

  const optimized = await optimizePhoto(file);

  const filename = `${randomUUID()}.webp`;

  const pathname =
    `contributions/photos/${filename}`;

  const blob = await put(
    pathname,
    optimized.buffer,
    {
      access: "private",
      token,
      contentType: optimized.mimeType,
      addRandomSuffix: false,
      allowOverwrite: false,
    }
  );

  return {
    filename,
    blobPathname: blob.pathname,
    mimeType: optimized.mimeType,
    filesize: optimized.filesize,
    width: optimized.width,
    height: optimized.height,
  };
}

// Suppression d'une photographie privée

export async function deleteContributionPhoto(
  pathname: string
): Promise<void> {
  const validPath =
    /^contributions\/photos\/[0-9a-f-]{36}\.webp$/i;

  if (!validPath.test(pathname)) {
    throw new Error(
      "Le chemin de la photographie est invalide."
    );
  }

  await del(pathname, {
    token: getStorageToken(),
  });
}
