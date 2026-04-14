import React from 'react';

export interface VNode {
  name: string;
  type: 'file' | 'dir';
  content?: string;
  children?: VNode[];
  hidden?: boolean;
  owner?: string;
  group?: string;
  size?: number;
  mimeType?: string;
}

const INITIAL_FS: VNode = {
  name: '/',
  type: 'dir',
  children: [
    {
      name: 'home',
      type: 'dir',
      children: [
        {
          name: 'bandit',
          type: 'dir',
          children: [
            { name: '-', type: 'file', content: 'CB_LEVEL_1_DASHED', size: 18, owner: 'bandit1', group: 'bandit1', mimeType: 'text/plain' },
            { name: '--spaces in this filename--', type: 'file', content: 'CB_LEVEL_2_SPACES', size: 18, owner: 'bandit2', group: 'bandit2', mimeType: 'text/plain' },
            {
              name: 'inhere',
              type: 'dir',
              children: [
                { name: '.hidden_flag', type: 'file', content: 'CB_LEVEL_3_HIDDEN', hidden: true, size: 18, owner: 'bandit3', group: 'bandit3', mimeType: 'text/plain' },
                { name: 'file1', type: 'file', content: '\x01\x02\x03\x04', size: 4, owner: 'bandit4', group: 'bandit4', mimeType: 'application/octet-stream' },
                { name: 'file2', type: 'file', content: '\x05\x06\x07\x08', size: 4, owner: 'bandit4', group: 'bandit4', mimeType: 'application/octet-stream' },
                { name: 'file3', type: 'file', content: 'CB_LEVEL_4_HUMAN', size: 17, owner: 'bandit4', group: 'bandit4', mimeType: 'text/plain' },
                { name: 'file4', type: 'file', content: '\x09\x0A\x0B\x0C', size: 4, owner: 'bandit4', group: 'bandit4', mimeType: 'application/octet-stream' },
              ]
            },
            { name: 'data.txt', type: 'file', content: 'random_line_1\nrandom_line_2\nmillionth CB_LEVEL_6_GREP\nrandom_line_3', size: 100, owner: 'bandit6', group: 'bandit6', mimeType: 'text/plain' },
            { name: 'encoded.txt', type: 'file', content: 'Q0JfTEVWRUxfN19CQVNFNjQ=', size: 24, owner: 'bandit7', group: 'bandit7', mimeType: 'text/plain' },
            { name: 'unique.txt', type: 'file', content: 'duplicate\nduplicate\nduplicate\nCB_LEVEL_8_UNIQUE\nduplicate\nduplicate', size: 60, owner: 'bandit8', group: 'bandit8', mimeType: 'text/plain' },
            { name: 'binary_data', type: 'file', content: '\x00\x01\x02\x03\x04\x05\x06\x07\x08\x09\x0A\x0B\x0C\x0D\x0E\x0F\nCB_LEVEL_9_STRINGS\n\x10\x11\x12\x13\x14\x15\x16\x17\x18\x19\x1A\x1B\x1C\x1D\x1E\x1F', size: 64, owner: 'bandit9', group: 'bandit9', mimeType: 'application/octet-stream' },
            { name: 'rot13.txt', type: 'file', content: 'PO_YRIRY_10_GENAFYNGVBA', size: 24, owner: 'bandit10', group: 'bandit10', mimeType: 'text/plain' }
          ]
        }
      ]
    },
    {
      name: 'var',
      type: 'dir',
      children: [
        {
          name: 'lib',
          type: 'dir',
          children: [
            {
              name: 'bandit7',
              type: 'dir',
              children: [
                { name: 'secret_data', type: 'file', content: 'CB_LEVEL_5_SEARCH', size: 33, owner: 'bandit7', group: 'bandit6', mimeType: 'text/plain' }
              ]
            }
          ]
        }
      ]
    }
  ]
};

/**
 * Expand character range notation like 'A-Za-z' into 'ABCDEF...XYZabcdef...xyz'.
 * Supports multiple ranges and literal characters mixed together.
 */
function expandCharRange(spec: string): string {
  // Remove surrounding quotes if present
  const s = spec.replace(/^['"]|['"]$/g, '');
  let result = '';
  let i = 0;
  while (i < s.length) {
    if (i + 2 < s.length && s[i + 1] === '-') {
      const start = s.charCodeAt(i);
      const end = s.charCodeAt(i + 2);
      if (end >= start) {
        for (let c = start; c <= end; c++) {
          result += String.fromCharCode(c);
        }
      }
      i += 3;
    } else {
      result += s[i];
      i++;
    }
  }
  return result;
}

export const useFileSystem = () => {
  const [fs] = React.useState<VNode>(INITIAL_FS);
  const [currentPath, setCurrentPath] = React.useState<string[]>(['home', 'bandit']);

  const getDir = (path: string[]): VNode | null => {
    let current = fs;
    for (const part of path) {
      const next = current.children?.find(c => c.name === part);
      if (!next || next.type !== 'dir') return null;
      current = next;
    }
    return current;
  };

  const resolvePath = (pathStr: string): string[] | null => {
    if (pathStr === '/') return [];
    if (pathStr === '~') return ['home', 'bandit'];
    
    const parts = pathStr.split('/').filter(p => p !== '' && p !== '.');
    let absolute = pathStr.startsWith('/') ? [] : [...currentPath];

    for (const part of parts) {
      if (part === '..') {
        if (absolute.length > 0) absolute.pop();
      } else {
        absolute.push(part);
      }
    }
    return absolute;
  };

  const ls = (pathStr: string = '.', options: { showHidden?: boolean, recursive?: boolean, long?: boolean } = {}): string[] => {
    const path = resolvePath(pathStr);
    if (!path) return ['ls: cannot access \'' + pathStr + '\': No such file or directory'];
    
    const results: string[] = [];
    const traverse = (currentPath: string[], isRoot: boolean = false) => {
      const dir = getDir(currentPath);
      if (!dir) return;

      if (options.recursive && !isRoot) {
        results.push('\n/' + currentPath.join('/') + ':');
      }

      const files = dir.children
        ?.filter(c => options.showHidden || !c.hidden) || [];

      if (options.long) {
        files.forEach(f => {
          const type = f.type === 'dir' ? 'd' : '-';
          const perms = 'rwxr-xr-x';
          const owner = f.owner || 'bandit';
          const group = f.group || 'bandit';
          const size = f.size || 0;
          results.push(`${type}${perms} 1 ${owner} ${group} ${size.toString().padStart(8)} Apr 06 10:38 ${f.name}`);
        });
      } else {
        results.push(files.map(f => f.name).join('  '));
      }

      if (options.recursive) {
        files.filter(f => f.type === 'dir').forEach(d => {
          traverse([...currentPath, d.name]);
        });
      }
    };

    traverse(path, true);
    return results;
  };

  const cd = (pathStr: string): string | null => {
    const path = resolvePath(pathStr);
    if (!path) return 'cd: ' + pathStr + ': No such file or directory';
    
    const dir = getDir(path);
    if (!dir) return 'cd: ' + pathStr + ': Not a directory';

    setCurrentPath(path);
    return null;
  };

  const cat = (pathStr: string): string => {
    const parts = pathStr.split('/');
    const fileName = parts.pop() || '';
    const dirPathStr = parts.join('/') || '.';
    
    const dirPath = resolvePath(dirPathStr);
    if (!dirPath) return 'cat: ' + pathStr + ': No such file or directory';

    const dir = getDir(dirPath);
    const file = dir?.children?.find(c => c.name === fileName);

    if (!file) return 'cat: ' + pathStr + ': No such file or directory';
    if (file.type === 'dir') return 'cat: ' + pathStr + ': Is a directory';

    return file.content || '';
  };

  const fileCmd = (pathStr: string): string => {
    const parts = pathStr.split('/');
    const fileName = parts.pop() || '';
    const dirPathStr = parts.join('/') || '.';
    
    const dirPath = resolvePath(dirPathStr);
    if (!dirPath) return pathStr + ': cannot open (No such file or directory)';

    const dir = getDir(dirPath);
    const node = dir?.children?.find(c => c.name === fileName);

    if (!node) return pathStr + ': cannot open (No such file or directory)';
    if (node.type === 'dir') return pathStr + ': directory';

    return pathStr + ': ' + (node.mimeType === 'text/plain' ? 'ASCII text' : 'data');
  };

  const find = (pathStr: string, criteria: { size?: string, user?: string, group?: string }): string[] => {
    const startPath = resolvePath(pathStr);
    if (!startPath) return ['find: \'' + pathStr + '\': No such file or directory'];

    const results: string[] = [];
    const traverse = (node: VNode, currentAcc: string[]) => {
      const fullPath = '/' + currentAcc.join('/');
      
      let matches = true;
      if (criteria.size) {
        const sizeVal = parseInt(criteria.size.replace('c', ''));
        if (node.size !== sizeVal) matches = false;
      }
      if (criteria.user && node.owner !== criteria.user) matches = false;
      if (criteria.group && node.group !== criteria.group) matches = false;

      if (matches && node.type === 'file') {
        results.push(fullPath);
      }

      if (node.children) {
        for (const child of node.children) {
          traverse(child, [...currentAcc, child.name]);
        }
      }
    };

    const startNode = getDir(startPath);
    if (startNode) traverse(startNode, startPath);

    return results;
  };

  const mkdir = (pathStr: string): string | null => {
    const parts = pathStr.split('/');
    const dirName = parts.pop() || '';
    const parentPathStr = parts.join('/') || '.';
    
    const parentPath = resolvePath(parentPathStr);
    if (!parentPath) return 'mkdir: cannot create directory \'' + pathStr + '\': No such file or directory';

    const parent = getDir(parentPath);
    if (!parent) return 'mkdir: cannot create directory \'' + pathStr + '\': Not a directory';
    if (parent.children?.some(c => c.name === dirName)) return 'mkdir: cannot create directory \'' + pathStr + '\': File exists';

    if (!parent.children) parent.children = [];
    parent.children.push({
      name: dirName,
      type: 'dir',
      children: [],
      owner: 'guest',
      group: 'guest'
    });
    return null;
  };

  const grep = (pattern: string, pathStr: string): string[] => {
    const path = resolvePath(pathStr);
    if (!path) return ['grep: ' + pathStr + ': No such file or directory'];

    const results: string[] = [];
    const node = getDir(path) || (path.length > 0 ? getDir(path.slice(0, -1))?.children?.find(c => c.name === path[path.length - 1]) : fs);

    if (!node) return ['grep: ' + pathStr + ': No such file or directory'];

    const searchNode = (n: VNode, currentPath: string) => {
      if (n.type === 'file' && n.content) {
        const lines = n.content.split('\n');
        lines.forEach(line => {
          if (line.includes(pattern)) {
            results.push(`${currentPath}: ${line}`);
          }
        });
      }
      if (n.children) {
        n.children.forEach(child => searchNode(child, currentPath + '/' + child.name));
      }
    };

    searchNode(node, pathStr);
    return results;
  };

  const writeFile = (pathStr: string, content: string): string | null => {
    const parts = pathStr.split('/');
    const fileName = parts.pop() || '';
    const dirPathStr = parts.join('/') || '.';
    
    const dirPath = resolvePath(dirPathStr);
    if (!dirPath) return 'nano: ' + pathStr + ': No such file or directory';

    const dir = getDir(dirPath);
    if (!dir) return 'nano: ' + pathStr + ': Not a directory';

    const existingFile = dir.children?.find(c => c.name === fileName);
    if (existingFile) {
      if (existingFile.type === 'dir') return 'nano: ' + pathStr + ': Is a directory';
      existingFile.content = content;
      existingFile.size = content.length;
    } else {
      if (!dir.children) dir.children = [];
      dir.children.push({
        name: fileName,
        type: 'file',
        content: content,
        size: content.length,
        owner: 'guest',
        group: 'guest',
        mimeType: 'text/plain'
      });
    }
    return null;
  };

  const base64 = (pathStr: string, decode: boolean = false): string => {
    const content = cat(pathStr);
    if (content.startsWith('cat:')) return content.replace('cat:', 'base64:');
    try {
      return decode ? atob(content) : btoa(content);
    } catch (_e) {
      return 'base64: invalid input';
    }
  };

  const sort = (pathStr: string): string[] => {
    const content = cat(pathStr);
    if (content.startsWith('cat:')) return [content.replace('cat:', 'sort:')];
    return content.split('\n').sort();
  };

  const uniq = (pathStr: string, uniqueOnly: boolean = false): string[] => {
    const content = cat(pathStr);
    if (content.startsWith('cat:')) return [content.replace('cat:', 'uniq:')];
    const lines = content.split('\n');
    if (uniqueOnly) {
      const counts: Record<string, number> = {};
      lines.forEach(l => counts[l] = (counts[l] || 0) + 1);
      return lines.filter(l => counts[l] === 1);
    }
    return Array.from(new Set(lines));
  };

  /** Combined sort | uniq for pipe support */
  const sortUniq = (pathStr: string, uniqueOnly: boolean = false): string[] => {
    const content = cat(pathStr);
    if (content.startsWith('cat:')) return [content.replace('cat:', 'sort:')];
    const sorted = content.split('\n').sort();
    if (uniqueOnly) {
      const counts: Record<string, number> = {};
      sorted.forEach(l => counts[l] = (counts[l] || 0) + 1);
      return sorted.filter(l => counts[l] === 1);
    }
    return Array.from(new Set(sorted));
  };

  const strings = (pathStr: string): string[] => {
    const content = cat(pathStr);
    if (content.startsWith('cat:')) return [content.replace('cat:', 'strings:')];
    // Simple filter for printable characters
    return content.split('\n').filter(l => l.length > 4 && /^[\x20-\x7E]*$/.test(l));
  };

  const tr = (pathStr: string, set1: string, set2: string): string => {
    const content = cat(pathStr);
    if (content.startsWith('cat:')) return content.replace('cat:', 'tr:');
    
    // Expand character ranges (e.g., 'A-Za-z' -> 'ABC...XYZabc...xyz')
    const expanded1 = expandCharRange(set1);
    const expanded2 = expandCharRange(set2);
    
    if (expanded1.length !== expanded2.length) {
      return `tr: when not truncating set1, string2 must be non-empty`;
    }
    
    let result = '';
    for (let i = 0; i < content.length; i++) {
      const char = content[i];
      const index = expanded1.indexOf(char);
      result += index !== -1 ? expanded2[index] : char;
    }
    return result;
  };

  return {
    currentPath: '/' + currentPath.join('/'),
    ls,
    cd,
    cat,
    fileCmd,
    find,
    mkdir,
    grep,
    writeFile,
    base64,
    sort,
    uniq,
    sortUniq,
    strings,
    tr
  };
};

