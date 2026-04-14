export interface Level {
  id: number;
  title: string;
  description: string;
  hint: string;
  solution: string;
}

export const LEVELS: Level[] = [
  {
    id: 0,
    title: "The Ghost in the Machine",
    description: "Welcome, initiate. Your first task is simple. The password for the next level is hidden in the source code of this very page. Inspect the HTML markup for a comment that shouldn't be there.",
    hint: "Right-click -> View Page Source (Ctrl+U). Search for 'SYSTEM_FLAG'.",
    solution: "View Page Source (Ctrl+U) and search for SYSTEM_FLAG in the HTML comments."
  },
  {
    id: 1,
    title: "Dashed Protocol",
    description: "The password for the next level is stored in a file called '-' located in the home directory. Use terminal commands to read it.",
    hint: "Try 'cat ./-' to read a file starting with a dash.",
    solution: "cat ./-"
  },
  {
    id: 2,
    title: "Space Odyssey",
    description: "The password for the next level is stored in a file called '--spaces in this filename--' located in the home directory.",
    hint: "Wrap the filename in quotes: cat \"--spaces in this filename--\"",
    solution: "cat \"--spaces in this filename--\""
  },
  {
    id: 3,
    title: "Hidden in Plain Sight",
    description: "The password for the next level is stored in a hidden file in the 'inhere' directory.",
    hint: "Use 'ls -a' to see hidden files (starting with a dot).",
    solution: "cd inhere\nls -a\ncat .hidden_flag"
  },
  {
    id: 4,
    title: "Human Readable",
    description: "The password for the next level is stored in the only human-readable file in the 'inhere' directory.",
    hint: "Use the 'file' command on each file to see its type, then cat the ASCII text one.",
    solution: "cd inhere\nfile file1\nfile file2\nfile file3\ncat file3"
  },
  {
    id: 5,
    title: "The Great Search",
    description: "The password for the next level is stored somewhere on the server and has the following properties: 33 bytes in size, owned by user 'bandit7', owned by group 'bandit6'.",
    hint: "Use 'find / -size 33c -user bandit7 -group bandit6'",
    solution: "find / -size 33c -user bandit7 -group bandit6\ncat /var/lib/bandit7/secret_data"
  },
  {
    id: 6,
    title: "Grep It",
    description: "The password for the next level is stored in the file 'data.txt' next to the word 'millionth'.",
    hint: "Use 'grep millionth data.txt'",
    solution: "grep millionth data.txt"
  },
  {
    id: 7,
    title: "Base64 Decoding",
    description: "The password for the next level is stored in the file 'encoded.txt' and is base64 encoded.",
    hint: "Use 'base64 -d encoded.txt'",
    solution: "base64 -d encoded.txt"
  },
  {
    id: 8,
    title: "The Only One",
    description: "The password for the next level is stored in the file 'unique.txt' and is the only line of text that occurs only once.",
    hint: "Use 'sort unique.txt | uniq -u' OR just 'uniq -u unique.txt'",
    solution: "sort unique.txt | uniq -u"
  },
  {
    id: 9,
    title: "Strings in Binary",
    description: "The password for the next level is stored in the file 'binary_data' in one of the few human-readable strings.",
    hint: "Use the 'strings' command to extract printable strings from the binary file.",
    solution: "strings binary_data"
  },
  {
    id: 10,
    title: "Translation",
    description: "The password for the next level is stored in 'rot13.txt' but has been rotated by 13 positions (ROT13).",
    hint: "Use 'tr' to rotate characters: tr A-Za-z N-ZA-Mn-za-m rot13.txt",
    solution: "tr A-Za-z N-ZA-Mn-za-m rot13.txt"
  }
];
