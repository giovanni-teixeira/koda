import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LogEntry {
  timestamp: string;
  context: string;
  message: string;
  stack?: string;
  extra?: Record<string, any>;
}

const ERROR_LOGS_STORAGE_KEY = '@koda_local_error_logs_v1';
const MAX_LOGS = 50;

class LocalLogger {
  private logs: LogEntry[] = [];
  private isLoaded = false;

  async init(): Promise<void> {
    if (this.isLoaded) return;
    try {
      const stored = await AsyncStorage.getItem(ERROR_LOGS_STORAGE_KEY);
      if (stored) {
        this.logs = JSON.parse(stored);
      }
      this.isLoaded = true;
    } catch {
      this.logs = [];
    }
  }

  async logError(context: string, error: unknown, extra?: Record<string, any>): Promise<void> {
    await this.init();
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      context,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      extra,
    };

    this.logs.unshift(entry);
    if (this.logs.length > MAX_LOGS) {
      this.logs = this.logs.slice(0, MAX_LOGS);
    }

    try {
      await AsyncStorage.setItem(ERROR_LOGS_STORAGE_KEY, JSON.stringify(this.logs));
    } catch {
      // Ignora falha de escrita no storage em caso de emergência
    }
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  async clearLogs(): Promise<void> {
    this.logs = [];
    try {
      await AsyncStorage.removeItem(ERROR_LOGS_STORAGE_KEY);
    } catch {
      // Ignora
    }
  }

  exportLogsAsText(): string {
    if (this.logs.length === 0) {
      return 'Nenhum erro registrado no Koda. Sistema operando 100% saudável!';
    }

    const header = `=== RELATÓRIO DE DIAGNÓSTICO KODA ===\nVersão: 1.0.0\nExportado em: ${new Date().toLocaleString('pt-BR')}\nTotal de Eventos: ${this.logs.length}\n=====================================\n\n`;

    const body = this.logs
      .map((l, idx) => {
        return `[#${idx + 1}] ${l.timestamp} | Contexto: ${l.context}\nMensagem: ${l.message}${l.stack ? `\nStack: ${l.stack}` : ''}${l.extra ? `\nDados: ${JSON.stringify(l.extra)}` : ''}\n-------------------------------------`;
      })
      .join('\n\n');

    return header + body;
  }
}

export const appLogger = new LocalLogger();
