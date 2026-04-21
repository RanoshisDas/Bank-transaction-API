import {Injectable, UnauthorizedException} from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET||"secret",
        });
    }

    async validate(payload: any) {
        if (payload.isClosed) {
            throw new UnauthorizedException('User account is closed');
        }
        return {
            id: payload.id,
            email: payload.email,
            name: payload.name,
        };
    }
}