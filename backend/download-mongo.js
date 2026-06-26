const { MongoMemoryServer } = require('mongodb-memory-server');

async function download() {
  console.log('Starting MongoDB binary pre-download (version 4.4.29)...');
  try {
    process.env.MONGOMS_VERSION = '4.4.29';
    const mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    console.log(`\nMongoDB binary downloaded successfully! Server is running at: ${uri}`);
    await mongoServer.stop();
    console.log('Server stopped. Pre-download complete.');
    process.exit(0);
  } catch (error) {
    console.error('Error during download:', error);
    process.exit(1);
  }
}

download();
