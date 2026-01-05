import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

import { STRATEGY_JWT_AUTH } from '../constants/strategy.constant'
import { UserAccessTokenClaims } from '../dtos/auth-token-output.dto'

@Injectable()
export class JwtAuthStrategy extends PassportStrategy(
  Strategy,
  STRATEGY_JWT_AUTH,
) {
  constructor(private readonly configService: ConfigService) {
    const publicKey = configService.get<string>('jwt.publicKey')

    if (!publicKey) {
      throw new Error('JWT public key is not configured')
    }

    super({
      algorithms: ['RS256'],
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: publicKey,
    })
  }

  async validate(payload: any): Promise<UserAccessTokenClaims> {
    // Passport automatically creates a user object, based on the value we return from the validate() method,
    // and assigns it to the Request object as req.user
    return {
      id: payload.sub,
      roles: payload.roles,
      username: payload.username,
    }
  }
}
