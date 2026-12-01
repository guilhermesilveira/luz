export type LuzOutputName = "vermelho" | "verde" | "azul" | "opacidade";

export type LuzCompileResult = {
  fragmentShader: string;
  assignedOutputs: LuzOutputName[];
  lineCount: number;
  volumeAverageFrames: number;
  trailAmount: number;
};

export const DEFAULT_VOLUME_AVERAGE_FRAMES = 30;

type TokenKind =
  | "number"
  | "identifier"
  | "plus"
  | "minus"
  | "star"
  | "slash"
  | "leftParen"
  | "rightParen"
  | "comma"
  | "equal"
  | "newline"
  | "eof";

type Token = {
  kind: TokenKind;
  value: string;
  line: number;
  column: number;
};

type Expression =
  | { kind: "number"; value: number; token: Token }
  | { kind: "variable"; name: string; token: Token }
  | {
      kind: "unary";
      operator: "+" | "-";
      expression: Expression;
      token: Token;
    }
  | {
      kind: "binary";
      operator: "+" | "-" | "*" | "/";
      left: Expression;
      right: Expression;
      token: Token;
    }
  | { kind: "call"; name: string; args: Expression[]; token: Token };

type Assignment = {
  name: string;
  expression: Expression;
  token: Token;
};

type FunctionDefinition = {
  args: number;
  compile: (args: string[]) => string;
};

const OUTPUT_VARIABLES: Record<string, LuzOutputName> = {
  vermelho: "vermelho",
  verde: "verde",
  azul: "azul",
  opacidade: "opacidade",
  alpha: "opacidade",
};

const BUILTIN_VARIABLES: Record<string, string> = {
  x: "x",
  y: "y",
  tempo: "tempo",
  mouse_x: "mouse_x",
  mouse_y: "mouse_y",
  espaco: "espaco",
  seta_esquerda: "seta_esquerda",
  seta_direita: "seta_direita",
  seta_cima: "seta_cima",
  seta_baixo: "seta_baixo",
  volume: "volume",
  volumemedio: "volumeMedio",
  volumemediotempo: "volumeMedioTempo",
  rastro: "rastro",
  camera_vermelho: "camera_vermelho",
  camera_verde: "camera_verde",
  camera_azul: "camera_azul",
  camera_luz: "camera_luz",
};

const FUNCTIONS: Record<string, FunctionDefinition> = {
  onda: {
    args: 1,
    compile: ([value]) => `(0.5 + 0.5 * sin(${value}))`,
  },
  distancia: {
    args: 4,
    compile: ([x1, y1, x2, y2]) =>
      `distance(vec2(${x1}, ${y1}), vec2(${x2}, ${y2}))`,
  },
  limite: {
    args: 1,
    compile: ([value]) => `clamp(${value}, 0.0, 1.0)`,
  },
  degrau: {
    args: 2,
    compile: ([value, cutoff]) => `step(${cutoff}, ${value})`,
  },
  ruido: {
    args: 3,
    compile: ([x, y, time]) => `luzNoise(vec3(${x}, ${y}, ${time}))`,
  },
  angulo: {
    args: 2,
    compile: ([x, y]) => `atan(${y}, ${x})`,
  },
  absoluto: {
    args: 1,
    compile: ([value]) => `abs(${value})`,
  },
  minimo: {
    args: 2,
    compile: ([a, b]) => `min(${a}, ${b})`,
  },
  maximo: {
    args: 2,
    compile: ([a, b]) => `max(${a}, ${b})`,
  },
  mistura: {
    args: 3,
    compile: ([a, b, amount]) => `mix(${a}, ${b}, ${amount})`,
  },
};

export class LuzLanguageError extends Error {
  line: number;
  column: number;

  constructor(message: string, token: Token) {
    super(message);
    this.name = "LuzLanguageError";
    this.line = token.line;
    this.column = token.column;
  }
}

function isIdentifierStart(character: string): boolean {
  return /[A-Za-zÀ-ÖØ-öø-ÿ_]/.test(character);
}

function isIdentifierPart(character: string): boolean {
  return /[A-Za-zÀ-ÖØ-öø-ÿ_0-9]/.test(character);
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  let line = 1;
  let column = 1;

  const add = (kind: TokenKind, value: string, tokenColumn = column) => {
    tokens.push({ kind, value, line, column: tokenColumn });
  };

  while (index < source.length) {
    const character = source[index];

    if (character === " " || character === "\t" || character === "\r") {
      index += 1;
      column += 1;
      continue;
    }

    if (character === "\n") {
      add("newline", "\n");
      index += 1;
      line += 1;
      column = 1;
      continue;
    }

    if (character === "#" || (character === "/" && source[index + 1] === "/")) {
      while (index < source.length && source[index] !== "\n") {
        index += 1;
        column += 1;
      }
      continue;
    }

    if (/\d/.test(character) || (character === "." && /\d/.test(source[index + 1] ?? ""))) {
      const start = index;
      const startColumn = column;
      let hasDot = character === ".";
      index += 1;
      column += 1;

      while (index < source.length) {
        const next = source[index];
        if (/\d/.test(next)) {
          index += 1;
          column += 1;
          continue;
        }
        if (next === "." && !hasDot) {
          hasDot = true;
          index += 1;
          column += 1;
          continue;
        }
        break;
      }

      add("number", source.slice(start, index), startColumn);
      continue;
    }

    if (isIdentifierStart(character)) {
      const start = index;
      const startColumn = column;
      index += 1;
      column += 1;

      while (index < source.length && isIdentifierPart(source[index])) {
        index += 1;
        column += 1;
      }

      add("identifier", source.slice(start, index).toLowerCase(), startColumn);
      continue;
    }

    const singleCharacters: Partial<Record<string, TokenKind>> = {
      "+": "plus",
      "-": "minus",
      "*": "star",
      "/": "slash",
      "(": "leftParen",
      ")": "rightParen",
      ",": "comma",
      "=": "equal",
    };
    const kind = singleCharacters[character];

    if (kind) {
      add(kind, character);
      index += 1;
      column += 1;
      continue;
    }

    throw new LuzLanguageError(
      `Não conheço o símbolo “${character}”. Tente usar apenas continhas simples.`,
      { kind: "eof", value: character, line, column },
    );
  }

  tokens.push({ kind: "eof", value: "", line, column });
  return tokens;
}

class Parser {
  private index = 0;
  private readonly tokens: Token[];

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): Assignment[] {
    const assignments: Assignment[] = [];
    this.skipNewlines();

    while (!this.check("eof")) {
      assignments.push(this.assignment());

      if (!this.check("newline") && !this.check("eof")) {
        throw new LuzLanguageError(
          "Cada criação precisa ficar em sua própria linha.",
          this.peek(),
        );
      }

      this.skipNewlines();
    }

    if (assignments.length === 0) {
      throw new LuzLanguageError("Escreva pelo menos uma fórmula para acender a tela.", this.peek());
    }

    return assignments;
  }

  private assignment(): Assignment {
    const name = this.consume(
      "identifier",
      "Comece a linha com um nome, como vermelho, verde ou azul.",
    );
    this.consume("equal", `Coloque um = depois de “${name.value}”.`);

    return {
      name: name.value,
      expression: this.expression(),
      token: name,
    };
  }

  private expression(): Expression {
    return this.addition();
  }

  private addition(): Expression {
    let expression = this.multiplication();

    while (this.match("plus", "minus")) {
      const operator = this.previous();
      const right = this.multiplication();
      expression = {
        kind: "binary",
        operator: operator.value as "+" | "-",
        left: expression,
        right,
        token: operator,
      };
    }

    return expression;
  }

  private multiplication(): Expression {
    let expression = this.unary();

    while (this.match("star", "slash")) {
      const operator = this.previous();
      const right = this.unary();
      expression = {
        kind: "binary",
        operator: operator.value as "*" | "/",
        left: expression,
        right,
        token: operator,
      };
    }

    return expression;
  }

  private unary(): Expression {
    if (this.match("plus", "minus")) {
      const operator = this.previous();
      return {
        kind: "unary",
        operator: operator.value as "+" | "-",
        expression: this.unary(),
        token: operator,
      };
    }

    return this.primary();
  }

  private primary(): Expression {
    if (this.match("number")) {
      const token = this.previous();
      return { kind: "number", value: Number(token.value), token };
    }

    if (this.match("identifier")) {
      const token = this.previous();

      if (this.match("leftParen")) {
        const args: Expression[] = [];
        if (!this.check("rightParen")) {
          do {
            args.push(this.expression());
          } while (this.match("comma"));
        }
        this.consume("rightParen", `Falta fechar o ) de “${token.value}”.`);
        return { kind: "call", name: token.value, args, token };
      }

      return { kind: "variable", name: token.value, token };
    }

    if (this.match("leftParen")) {
      const expression = this.expression();
      this.consume("rightParen", "Falta fechar este parêntese.");
      return expression;
    }

    throw new LuzLanguageError(
      "Esperava encontrar um número, um nome ou uma continha aqui.",
      this.peek(),
    );
  }

  private skipNewlines() {
    while (this.match("newline")) {
      // Intentionally empty.
    }
  }

  private match(...kinds: TokenKind[]): boolean {
    for (const kind of kinds) {
      if (this.check(kind)) {
        this.index += 1;
        return true;
      }
    }
    return false;
  }

  private consume(kind: TokenKind, message: string): Token {
    if (this.check(kind)) {
      this.index += 1;
      return this.previous();
    }
    throw new LuzLanguageError(message, this.peek());
  }

  private check(kind: TokenKind): boolean {
    return this.peek().kind === kind;
  }

  private peek(): Token {
    return this.tokens[this.index];
  }

  private previous(): Token {
    return this.tokens[this.index - 1];
  }
}

function glslNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return "0.0";
  }
  return Number.isInteger(value) ? `${value}.0` : String(value);
}

function closestWord(word: string, choices: string[]): string | null {
  const distance = (left: string, right: string) => {
    const rows = Array.from({ length: left.length + 1 }, (_, row) => [row]);
    for (let column = 1; column <= right.length; column += 1) rows[0][column] = column;

    for (let row = 1; row <= left.length; row += 1) {
      for (let column = 1; column <= right.length; column += 1) {
        rows[row][column] = Math.min(
          rows[row - 1][column] + 1,
          rows[row][column - 1] + 1,
          rows[row - 1][column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1),
        );
      }
    }
    return rows[left.length][right.length];
  };

  const ranked = choices
    .map((choice) => ({ choice, distance: distance(word, choice) }))
    .sort((a, b) => a.distance - b.distance);
  return ranked[0] && ranked[0].distance <= 2 ? ranked[0].choice : null;
}

export function compileLuz(source: string): LuzCompileResult {
  const assignments = new Parser(tokenize(source)).parse();
  const variables = new Map<string, string>([
    ["vermelho", "vermelho"],
    ["verde", "verde"],
    ["azul", "azul"],
    ["opacidade", "opacidade"],
    ["alpha", "opacidade"],
    ...Object.entries(BUILTIN_VARIABLES),
  ]);
  let variableIndex = 0;
  let volumeAverageFrames = DEFAULT_VOLUME_AVERAGE_FRAMES;
  let trailAmount = 0;
  const lines: string[] = [];
  const assignedOutputs = new Set<LuzOutputName>();

  const compileExpression = (expression: Expression): string => {
    switch (expression.kind) {
      case "number":
        return glslNumber(expression.value);
      case "variable": {
        const variable = variables.get(expression.name);
        if (!variable) {
          const suggestion = closestWord(expression.name, [...variables.keys()]);
          throw new LuzLanguageError(
            suggestion
              ? `Não conheço “${expression.name}”. Você quis dizer “${suggestion}”?`
              : `Não conheço “${expression.name}” ainda. Crie esse valor em uma linha acima.`,
            expression.token,
          );
        }
        return variable;
      }
      case "unary":
        return `(${expression.operator}${compileExpression(expression.expression)})`;
      case "binary": {
        const left = compileExpression(expression.left);
        const right = compileExpression(expression.right);
        return `(${left} ${expression.operator} ${right})`;
      }
      case "call": {
        const definition = FUNCTIONS[expression.name];
        if (!definition) {
          const suggestion = closestWord(expression.name, Object.keys(FUNCTIONS));
          throw new LuzLanguageError(
            suggestion
              ? `Não conheço “${expression.name}”. Você quis dizer “${suggestion}”?`
              : `Não conheço a palavra mágica “${expression.name}”.`,
            expression.token,
          );
        }
        if (expression.args.length !== definition.args) {
          throw new LuzLanguageError(
            `“${expression.name}” precisa de ${definition.args} ${definition.args === 1 ? "valor" : "valores"}, mas recebeu ${expression.args.length}.`,
            expression.token,
          );
        }
        return definition.compile(expression.args.map(compileExpression));
      }
    }
  };

  const compileStaticNumber = (expression: Expression): number | null => {
    if (expression.kind === "number") return expression.value;
    if (expression.kind === "unary") {
      const value = compileStaticNumber(expression.expression);
      if (value === null) return null;
      return expression.operator === "-" ? -value : value;
    }
    if (expression.kind === "binary") {
      const left = compileStaticNumber(expression.left);
      const right = compileStaticNumber(expression.right);
      if (left === null || right === null) return null;
      if (expression.operator === "+") return left + right;
      if (expression.operator === "-") return left - right;
      if (expression.operator === "*") return left * right;
      if (right === 0) return null;
      return left / right;
    }
    return null;
  };

  for (const assignment of assignments) {
    if (assignment.name === "volumemediotempo") {
      const requestedFrames = compileStaticNumber(assignment.expression);
      if (requestedFrames === null || !Number.isFinite(requestedFrames)) {
        throw new LuzLanguageError(
          "Use apenas uma continha com números em volumeMedioTempo.",
          assignment.token,
        );
      }
      const roundedFrames = Math.round(requestedFrames);
      if (roundedFrames < 1 || roundedFrames > 120) {
        throw new LuzLanguageError(
          "volumeMedioTempo precisa ficar entre 1 e 120 quadros.",
          assignment.token,
        );
      }
      volumeAverageFrames = roundedFrames;
      lines.push(`volumeMedioTempo = ${glslNumber(roundedFrames)};`);
      continue;
    }

    if (assignment.name === "rastro") {
      const requestedTrail = compileStaticNumber(assignment.expression);
      if (requestedTrail === null || !Number.isFinite(requestedTrail)) {
        throw new LuzLanguageError(
          "Use apenas uma continha com números em rastro.",
          assignment.token,
        );
      }
      if (requestedTrail < 0 || requestedTrail > 0.99) {
        throw new LuzLanguageError(
          "rastro precisa ficar entre 0 e 0.99.",
          assignment.token,
        );
      }
      trailAmount = requestedTrail;
      lines.push(`rastro = ${glslNumber(requestedTrail)};`);
      continue;
    }

    const compiled = compileExpression(assignment.expression);
    const existing = variables.get(assignment.name);

    const outputName = OUTPUT_VARIABLES[assignment.name];
    if (outputName) {
      lines.push(`${outputName} = ${compiled};`);
      assignedOutputs.add(outputName);
    } else if (existing && !BUILTIN_VARIABLES[assignment.name]) {
      lines.push(`${existing} = ${compiled};`);
    } else {
      if (BUILTIN_VARIABLES[assignment.name]) {
        throw new LuzLanguageError(
          `“${assignment.name}” já é uma palavra especial e não pode receber outro valor.`,
          assignment.token,
        );
      }
      const glslName = `valor_${variableIndex}`;
      variableIndex += 1;
      variables.set(assignment.name, glslName);
      lines.push(`float ${glslName} = ${compiled};`);
    }
  }

  return {
    fragmentShader: buildFragmentShader(lines),
    assignedOutputs: [...assignedOutputs],
    lineCount: assignments.length,
    volumeAverageFrames,
    trailAmount,
  };
}

function buildFragmentShader(lines: string[]): string {
  return `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_space;
uniform vec4 u_arrows;
uniform float u_volume;
uniform float u_volume_medio;
uniform sampler2D u_camera;
uniform vec2 u_camera_size;

out vec4 luz_final;

float luzHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float luzNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(mix(luzHash(i + vec3(0, 0, 0)), luzHash(i + vec3(1, 0, 0)), f.x),
        mix(luzHash(i + vec3(0, 1, 0)), luzHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(luzHash(i + vec3(0, 0, 1)), luzHash(i + vec3(1, 0, 1)), f.x),
        mix(luzHash(i + vec3(0, 1, 1)), luzHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}

void main() {
  vec2 coordenada = gl_FragCoord.xy / u_resolution.xy;
  float x = coordenada.x;
  float y = coordenada.y;
  float tempo = u_time;
  float mouse_x = u_mouse.x;
  float mouse_y = u_mouse.y;
  float espaco = u_space;
  float seta_esquerda = u_arrows.x;
  float seta_direita = u_arrows.y;
  float seta_cima = u_arrows.z;
  float seta_baixo = u_arrows.w;
  float volume = u_volume;
  float volumeMedio = u_volume_medio;
  float volumeMedioTempo = ${DEFAULT_VOLUME_AVERAGE_FRAMES.toFixed(1)};
  float rastro = 0.0;

  vec2 camera_coordenada = coordenada;
  float camera_proporcao = u_camera_size.x / max(u_camera_size.y, 1.0);
  if (camera_proporcao > 1.0) {
    camera_coordenada.x = (camera_coordenada.x - 0.5) / camera_proporcao + 0.5;
  } else {
    camera_coordenada.y = (camera_coordenada.y - 0.5) * camera_proporcao + 0.5;
  }
  vec3 camera_cor = texture(u_camera, camera_coordenada).rgb;
  float camera_vermelho = camera_cor.r;
  float camera_verde = camera_cor.g;
  float camera_azul = camera_cor.b;
  float camera_luz = (camera_cor.r + camera_cor.g + camera_cor.b) / 3.0;

  float vermelho = 0.0;
  float verde = 0.0;
  float azul = 0.0;
  float opacidade = 1.0;

  ${lines.join("\n  ")}

  luz_final = vec4(
    clamp(vec3(vermelho, verde, azul), 0.0, 1.0),
    clamp(opacidade, 0.0, 1.0)
  );
}`;
}

export function formatLuzError(error: unknown): string {
  if (error instanceof LuzLanguageError) {
    return `Linha ${error.line}, coluna ${error.column}: ${error.message}`;
  }
  return error instanceof Error ? error.message : "Aconteceu algo inesperado com esta fórmula.";
}
