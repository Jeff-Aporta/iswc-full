
export type ModuloDemo = {
  montarDemoCompartida(opts: { manifest: URL; categorias?: Record<string, string> }): Promise<void>;
};
