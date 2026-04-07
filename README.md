# asher

## Instalação do Claude Code

### Método principal
```bash
curl -fsSL https://claude.ai/install.sh | bash
```

### Solução de problemas

Se a instalação falhar com erro de **timeout**, tente as seguintes alternativas:

1. **Execute novamente** — pode ser uma instabilidade temporária na rede.

2. **Use a flag `--force`** para ignorar verificações:
   ```bash
   curl -fsSL https://claude.ai/install.sh | bash -s -- --force
   ```

3. **Instale via npm** (alternativa recomendada):
   ```bash
   npm install -g @anthropic-ai/claude-code
   ```

4. **Verifique sua rede** — desative VPN, verifique se `storage.googleapis.com` não está bloqueado por firewall.
