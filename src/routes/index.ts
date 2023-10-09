import errs from "restify-errors";
import axios from "axios";

const API_URL = "https://prod-api.kosetto.com/users";

export default (app: any, client: any) => {
    app.get("/status", (req: any, res: any, next: any) => {
        res.send(200);

        next();
    });
};
