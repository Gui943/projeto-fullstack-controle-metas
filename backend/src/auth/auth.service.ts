import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsuariosService } from '../usuarios/usuarios.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, senha: string) {
    const usuario = await this.usuarios.buscarPorEmail(email);
    const senhaOk = usuario ? await bcrypt.compare(senha, usuario.senha) : false;

    if (!usuario || !senhaOk) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    const token = await this.jwt.signAsync({ sub: usuario.id, email: usuario.email });
    return { access_token: token };
  }
}