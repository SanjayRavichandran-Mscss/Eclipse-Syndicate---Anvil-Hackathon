// src/sql/parser.ts
export interface ParsedSQL {
  type: 'CREATE_TABLE' | 'INSERT' | 'UPDATE' | 'DELETE' | 'SELECT';
  table: string;
  data?: any;
  where?: any;
  columns?: string[];
  values?: any[];
}

export class SQLParser {
  static parse(sql: string): ParsedSQL {
    const upperSql = sql.toUpperCase().trim();
    
    if (upperSql.startsWith('CREATE TABLE')) {
      return this.parseCreateTable(sql);
    }
    if (upperSql.startsWith('INSERT INTO')) {
      return this.parseInsert(sql);
    }
    if (upperSql.startsWith('UPDATE')) {
      return this.parseUpdate(sql);
    }
    if (upperSql.startsWith('DELETE FROM')) {
      return this.parseDelete(sql);
    }
    if (upperSql.startsWith('SELECT')) {
      return this.parseSelect(sql);
    }
    
    throw new Error(`Unsupported SQL: ${sql}`);
  }

  private static parseCreateTable(sql: string): ParsedSQL {
    const match = sql.match(/CREATE TABLE (\w+)\s*\(([^)]+)\)/i);
    if (!match) throw new Error('Invalid CREATE TABLE');
    
    return {
      type: 'CREATE_TABLE',
      table: match[1],
      data: { columns: match[2] }
    };
  }

  private static parseInsert(sql: string): ParsedSQL {
    const match = sql.match(/INSERT INTO (\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i);
    if (!match) throw new Error('Invalid INSERT');
    
    const columns = match[2].split(',').map(c => c.trim());
    const values = match[3].split(',').map(v => v.trim().replace(/'/g, ''));
    
    const data: any = {};
    columns.forEach((col, idx) => {
      data[col] = values[idx];
    });
    
    return {
      type: 'INSERT',
      table: match[1],
      data
    };
  }

  private static parseUpdate(sql: string): ParsedSQL {
    const match = sql.match(/UPDATE (\w+)\s+SET\s+(\w+)\s*=\s*'([^']+)'\s+WHERE\s+id\s*=\s*'([^']+)'/i);
    if (!match) throw new Error('Invalid UPDATE');
    
    return {
      type: 'UPDATE',
      table: match[1],
      data: { column: match[2], value: match[3] },
      where: { id: match[4] }
    };
  }

  private static parseDelete(sql: string): ParsedSQL {
    const match = sql.match(/DELETE FROM (\w+)\s+WHERE\s+id\s*=\s*'([^']+)'/i);
    if (!match) throw new Error('Invalid DELETE');
    
    return {
      type: 'DELETE',
      table: match[1],
      where: { id: match[2] }
    };
  }

  private static parseSelect(sql: string): ParsedSQL {
    const match = sql.match(/SELECT (.+?) FROM (\w+)(?:\s+WHERE\s+(.+))?/i);
    if (!match) throw new Error('Invalid SELECT');
    
    return {
      type: 'SELECT',
      table: match[2],
      columns: match[1] === '*' ? undefined : match[1].split(',').map(c => c.trim()),
      where: match[3] ? this.parseWhere(match[3]) : undefined
    };
  }

  private static parseWhere(whereClause: string): any {
    const match = whereClause.match(/(\w+)\s*=\s*'([^']+)'/);
    if (match) {
      return { [match[1]]: match[2] };
    }
    return {};
  }
}