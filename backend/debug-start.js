const fs = require('fs');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('./dist/app.module');

async function bootstrap() {
    try {
        const app = await NestFactory.create(AppModule, { logger: false });
        fs.writeFileSync('debug_success.txt', 'App created');
        await app.close();
    } catch (err) {
        fs.writeFileSync('debug_error.txt', err.message + '\n' + err.stack);
        process.exit(1);
    }
}
bootstrap();
