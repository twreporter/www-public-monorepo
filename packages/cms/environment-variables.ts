const {
  NODE_ENV,
  DATABASE_URL,
  GCS_ORIGIN,
  IMAGES_BASE_URL,
  IMAGES_RESIZED_URL,
  IMAGES_STORAGE_PATH,
  RELEASE_BRANCH,
  FRONTEND_REVALIDATE_URL,
  FRONTEND_REVALIDATE_SECRET,
} = process.env

const environmentVariables = {
  nodeEnv: NODE_ENV || 'development', // value could be 'development', 'production' or 'test'
  database: {
    url: DATABASE_URL || 'mysql://root:password@localhost:3306/twreporter-cms',
  },
  gcs: {
    origin: GCS_ORIGIN || 'http://localhost:3000',
  },
  images: {
    baseUrl: IMAGES_BASE_URL || '/images',
    resizedUrl: IMAGES_RESIZED_URL || '/resized-images',
    storagePath: IMAGES_STORAGE_PATH || 'public/images',
  },
  releaseBranch: RELEASE_BRANCH || 'master',
  // Purges a published article from the frontend cache. Both are optional:
  // without them the frontend just falls back to its own revalidate window.
  frontendRevalidation: {
    url: FRONTEND_REVALIDATE_URL || '',
    secret: FRONTEND_REVALIDATE_SECRET || '',
  },
}

export default environmentVariables
