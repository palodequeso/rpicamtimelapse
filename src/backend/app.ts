import * as express from 'express';
import * as fs from 'fs';
import * as path from 'path';

export default class App {
    private _app: express.Application;

    constructor() {
        this._app = express();
        this._init();
    }

    public get imagesDir() {
        return process.env.IMAGES_DIR || path.join(__dirname, '../images');
    }

    private _init() {
        this._app.get('/images', (_, res) => {
            const images = [];
            const imagesDir = fs.readdirSync(this.imagesDir);
            for (const subDir of imagesDir) {
                const subDirPath = path.join(this.imagesDir, subDir);
                if (fs.statSync(subDirPath).isDirectory()) {
                    const dateImages = fs.readdirSync(subDirPath).filter(file => /\.(jpg|jpeg|png|gif)$/i.test(file));
                    for (const image of dateImages) {
                        const imagePath = path.join(subDirPath, image);
                        if (fs.statSync(imagePath).isFile()) {
                            images.push({
                                name: image,
                                time: image.split('.jpg')[0],
                                date: subDir,
                            });
                        }
                    }
                }
            }
                    
            res.status(200).json({
                images,
            });
        });

        this._app.get('/images/:date/:time', (req, res) => {
            const { date, time } = req.params;
            const imagePath = path.join(this.imagesDir, date, `${time}.jpg`);

            if (fs.existsSync(imagePath)) {
                res.sendFile(imagePath);
            } else {
                console.error(`Image not found: ${imagePath}`);
                res.status(404).send('Image not found');
            }
        });

        this._app.get('/', (_, res) => {
            res.sendFile(path.join(__dirname, '../index.html'));
        });
        this._app.use(express.static(path.join(__dirname, '../')));
        this._app.use(express.json());
        this._app.use(express.urlencoded({ extended: true }));
    }

    public listen() {
        this._app.listen(this.port, () => {
            console.log('Server started on port 3000');
        });
    }

    get app() {
        return this._app;
    }

    get router() {
        return this._app;
    }

    get port() {
        return process.env.PORT || 3000;
    }

    get host() {
        return process.env.HOST || 'localhost';
    }
}
