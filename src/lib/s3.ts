import { S3Client } from '@aws-sdk/client-s3';

export const getS3ClientFromConfig = (config: any): S3Client | null => {
  try {
    const { endpoint, accessKey, secretKey } = config;
    
    if (!endpoint || !accessKey || !secretKey) return null;

    let region = 'auto';
    if (endpoint.includes('amazonaws.com')) {
      const match = endpoint.match(/s3\.([a-z0-9-]+)\.amazonaws\.com/);
      if (match) region = match[1];
    }

    return new S3Client({
      region,
      endpoint: endpoint.startsWith('http') ? endpoint : `https://${endpoint}`,
      forcePathStyle: true,
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      }
    });
  } catch (e) {
    return null;
  }
};
