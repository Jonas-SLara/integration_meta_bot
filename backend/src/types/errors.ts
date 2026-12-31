
//TODO implementar timpagem de erros personalizados

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super("Já existe um usuário cadastrado com este e-mail.");
    this.name = "EmailAlreadyRegisteredError";
  }
}

export class BusinessPortfolioAlreadyRegisteredError extends Error {
  constructor() {
    super("Já existe uma conta cadastrada com este portfólio empresarial.");
    this.name = "BusinessPortfolioAlreadyRegisteredError";
  }
}
