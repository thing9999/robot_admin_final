import http from 'http';

const isInternetAvailable = (websiteUrl = 'www.google.com', port = 80, restApi = '') => {
    DEBUG && console.log(`url`, websiteUrl)
    DEBUG && console.log(`port`, port)
    DEBUG && console.log(`api`, restApi)
    return new Promise((resolve, reject) => {
        const options = {
            hostname: websiteUrl,
            port: port,
            path: `/${restApi}`,
            method: 'GET',
            socketTimeout: 3000,
        };

        const req = http.request(options, (response) => {
            DEBUG && console.log(`network check ok`)
            resolve(response.statusCode === 200);
        });

        req.on('error', (err) => {
            DEBUG && console.error(`✅ REST API ${websiteUrl} ok (F)`);
            resolve(false);
        });

        req.end();
    });
};

export {
    isInternetAvailable
}

const DEBUG = false;