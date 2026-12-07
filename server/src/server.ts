import app from "./app";
import { sequelize } from "./config/database";
import { env } from "./config/env";

async function startServer() {
    try{
        await sequelize.authenticate();
        await sequelize.sync();
        console.log("Database Connected");
        app.listen(env.PORT, () => {
            console.log(`server running on port ${env.PORT}`)
        });
    } catch (error) {
        console.error(error);
        await sequelize.close();
        process.exitCode = 1;
    }
}
startServer();
