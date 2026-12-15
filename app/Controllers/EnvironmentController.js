export default async function EnvironmentController(request, response) {

    return response.json({
        environment: "local",

        database: {
            host: "localhost",
            port: 6789
        },

        web: {
            host: "localhost",
            port: 3000
        }
    });

}
