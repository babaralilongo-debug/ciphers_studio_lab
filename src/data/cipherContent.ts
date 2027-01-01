import type {
  CipherChallenge,
  CipherId,
  CipherMetadata,
  CipherPreset,
  CipherTheoryData,
} from '../types/cipher';
import type { PythonFunctionTab } from '../components/PythonSyntaxCodeBlock';
import {
  ADVANCED_CIPHER_CONFIGS,
  NEW_CIPHERS_METADATA,
} from './advancedCipherContent';

export const ALL_CIPHERS_METADATA: CipherMetadata[] = [
  {
    id: 'caesar',
    name: 'Caesar Cipher',
    shortName: 'Caesar',
    category: 'Monoalphabetic Substitution',
    keySummary: 'Integer Shift (0–25)',
    securityBadge: 'Low · 25 Keys (Educational)',
    description:
      'Shifts every letter forward or backward by a fixed number of positions modulo 26 while preserving word spacing.',
    accentColor: 'sky',
  },
  {
    id: 'hill',
    name: 'Hill Cipher',
    shortName: 'Hill (2×2 / 3×3)',
    category: 'Polygraphic Linear Algebra',
    keySummary: '2×2 or 3×3 Invertible Matrix mod 26',
    securityBadge: 'Low (Known-Plaintext) · Block Diffusion',
    description:
      'Encrypts letter pairs (2×2) or triples (3×3) as vectors multiplied by a modular key matrix and decrypts via its modular inverse.',
    accentColor: 'amber',
  },
  {
    id: 'single-columnar',
    name: 'Single Columnar Transposition',
    shortName: 'Single Columnar',
    category: 'Classical Transposition',
    keySummary: '1 Keyword Grid + Pad (_)',
    securityBadge: 'Low · Single Permutation Pass',
    description:
      'Writes text row-by-row into a rectangular grid and reads columns in alphabetical keyword rank order.',
    accentColor: 'emerald',
  },
  {
    id: 'rail-fence',
    name: 'Rail Fence Cipher',
    shortName: 'Rail Fence',
    category: 'Zigzag Transposition',
    keySummary: 'Number of Rails (2–10)',
    securityBadge: 'Low · Small Rail Keyspace',
    description:
      'Writes text diagonally up and down across a set number of horizontal rails, then reads each rail left-to-right.',
    accentColor: 'teal',
  },
  {
    id: 'double-columnar',
    name: 'Double Columnar Transposition',
    shortName: 'Double Columnar',
    category: 'Two-Pass Transposition',
    keySummary: '2 Keyword Grids (Key 1 → Key 2)',
    securityBadge: 'High (Manual) · Broken (Modern)',
    description:
      'Applies columnar transposition twice with two independent keys, preserving spaces and trimming round padding.',
    accentColor: 'violet',
  },
  {
    id: 'otp',
    name: 'One-Time Pad (OTP)',
    shortName: 'One-Time Pad',
    category: 'Information-Theoretic Secrecy',
    keySummary: 'Non-Repeating Key ≥ Plaintext',
    securityBadge: 'Unbreakable (If Truly Random & Unreused)',
    description:
      'Combines each plaintext letter with an independent random key letter modulo 26—mathematically unbreakable when used once.',
    accentColor: 'indigo',
  },
  {
    id: 'xor',
    name: 'XOR Cipher',
    shortName: 'XOR Cipher',
    category: 'Bitwise Stream Foundation',
    keySummary: 'Repeating ASCII Key (8-bit ⊕)',
    securityBadge: 'Low (Repeating Key) · Core Stream Gate',
    description:
      'Performs bitwise exclusive-OR between ASCII bytes and a key, displaying binary bit flips and hexadecimal ciphertext.',
    accentColor: 'rose',
  },
  ...NEW_CIPHERS_METADATA,
];

export interface GenericCipherConfig {
  id: Exclude<CipherId, 'double-columnar'>;
  name: string;
  tagline: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroTitleEnd: string;
  heroDescription: string;
  presets: CipherPreset[];
  pythonFileName: string;
  pythonSubtitle: string;
  pythonCode: string;
  pythonTabs: PythonFunctionTab[];
  pythonFooterNote: string;
  guideSteps: {
    kicker: string;
    title: string;
    body: string;
    highlight?: boolean;
  }[];
  theory: CipherTheoryData;
  challenges: CipherChallenge[];
}

export const GENERIC_CIPHER_CONFIGS: Record<
  Exclude<CipherId, 'double-columnar'>,
  GenericCipherConfig
> = {
  ...ADVANCED_CIPHER_CONFIGS,
  // ==========================================================================
  // 1. CAESAR CIPHER
  // ==========================================================================
  caesar: {
    id: 'caesar',
    name: 'Caesar Cipher',
    tagline: 'Monoalphabetic Substitution · Modulo 26 Alphabet Shift',
    heroTitleStart: 'Explore',
    heroTitleHighlight: 'Caesar Cipher',
    heroTitleEnd: 'Alphabet Shifting',
    heroDescription:
      'Enter plaintext or ciphertext, pick a shift key between 0 and 25, and inspect the 26-letter substitution table and character-by-character arithmetic.',
    presets: [
      {
        id: 'caesar-classic',
        label: 'Julius Caesar (Shift 3)',
        subtitle: 'Shift 3 · VENI VIDI VICI',
        text: 'VENI VIDI VICI',
        shift: 3,
      },
      {
        id: 'caesar-eagle',
        label: 'Field Dispatch (Shift 7)',
        subtitle: 'Shift 7 · ATTACK AT DAWN',
        text: 'ATTACK AT DAWN',
        shift: 7,
      },
      {
        id: 'caesar-rot13',
        label: 'ROT13 Self-Inverse',
        subtitle: 'Shift 13 · CRYPTOGRAPHY LAB',
        text: 'CRYPTOGRAPHY LAB',
        shift: 13,
      },
    ],
    pythonFileName: 'caesar_cipher.py',
    pythonSubtitle:
      'Clean Python implementation shifting A–Z and a–z modulo 26 while preserving spaces and punctuation.',
    pythonCode: `def caesar_encrypt(text: str, shift: int) -> str:
    shift = shift % 26
    result = []
    for ch in text:
        if "A" <= ch <= "Z":
            result.append(chr((ord(ch) - 65 + shift) % 26 + 65))
        elif "a" <= ch <= "z":
            result.append(chr((ord(ch) - 97 + shift) % 26 + 97))
        else:
            result.append(ch)
    return "".join(result)


def caesar_decrypt(ciphertext: str, shift: int) -> str:
    return caesar_encrypt(ciphertext, -shift)


if __name__ == "__main__":
    msg = "VENI VIDI VICI"
    enc = caesar_encrypt(msg, 3)
    print("Encrypted:", enc)
    print("Decrypted:", caesar_decrypt(enc, 3))`,
    pythonTabs: [
      {
        id: 'all',
        label: 'All Functions',
        range: null,
        explanation:
          'Complete Caesar cipher shifting uppercase and lowercase ASCII letters modulo 26 while passing spaces and symbols through untouched.',
      },
      {
        id: 'encrypt',
        label: 'caesar_encrypt()',
        range: [1, 11],
        explanation:
          'Normalizes shift modulo 26, converts each letter to 0–25 index, adds shift mod 26, and maps back to ASCII.',
      },
      {
        id: 'decrypt',
        label: 'caesar_decrypt()',
        range: [14, 15],
        explanation:
          'Decryption simply calls caesar_encrypt with -shift because shifting backward by k undoes shifting forward by k modulo 26.',
      },
    ],
    pythonFooterNote:
      'Because there are only 25 non-trivial shifts in the English alphabet, Caesar cipher is ideal for teaching modular arithmetic—never for real security.',
    guideSteps: [
      {
        kicker: '01. Index Mapping',
        title: 'Convert Letters to 0–25',
        body: 'Map A=0, B=1, ..., Z=25 using ASCII offsets (ord(ch) - 65) while keeping spaces and punctuation unchanged.',
      },
      {
        kicker: '02. Modular Shift',
        title: 'Add Shift Modulo 26',
        body: 'Compute (P + k) mod 26 so letters past Z wrap smoothly back around to A, B, C.',
        highlight: true,
      },
      {
        kicker: '03. Inverse Subtraction',
        title: 'Decrypt by Subtracting k',
        body: 'Reverse encryption with (C - k + 26) mod 26—or run Shift 13 (ROT13) twice to recover the original text.',
      },
      {
        kicker: '04. Tiny Keyspace',
        title: 'Only 25 Possible Keys',
        body: 'With just 25 meaningful shifts, anyone can test every candidate in seconds without specialized hardware.',
      },
    ],
    theory: {
      usesIntro:
        'The Caesar Cipher is primarily used today for cryptography education, puzzle solving, and lightweight spoiler/text obfuscation (ROT13), after originating as a practical Roman military cipher.',
      usesGroups: [
        {
          title: '1. Historical Military Communications',
          items: [
            {
              heading: 'Roman Field Dispatches.',
              text: 'Julius Caesar famously used a fixed shift of 3 to protect military orders from illiterate or casual adversaries.',
            },
            {
              heading: 'Augustus Variant.',
              text: 'Emperor Augustus used a right shift of 1 without wrap-around on the end of the alphabet.',
            },
          ],
        },
        {
          title: '2. Modern Computing & ROT13',
          items: [
            {
              heading: 'ROT13 Spoiler Hiding.',
              text: 'Usenet forums, CTF hints, and developer tools use shift 13 because encrypting twice restores the original text automatically.',
            },
            {
              heading: 'Component in Polyalphabetic Ciphers.',
              text: 'Every row of the Vigenère table is a Caesar cipher with a different shift, making Caesar the foundational building block.',
            },
          ],
        },
        {
          title: '3. Education & Beginner Labs',
          items: [
            {
              heading: 'Teaching Modular Arithmetic.',
              text: 'Introduces students to wrap-around arithmetic mod 26, keyspaces, and why small keyspaces fail brute-force.',
            },
            {
              heading: 'Frequency Analysis Baseline.',
              text: 'Demonstrates how shifting preserves the entire shape of a language’s letter frequency histogram.',
            },
          ],
        },
      ],
      limitationsIntro:
        'The Caesar Cipher is severely limited by its tiny 25-key search space and complete preservation of letter frequencies and word lengths.',
      weaknesses: [
        {
          title: '25-Key Exhaustive Search',
          desc: 'There are only 25 valid non-zero shifts, allowing instant brute-force recovery by hand or script.',
        },
        {
          title: 'Identical Frequency Distribution',
          desc: 'The most frequent plaintext letter (E in English) simply shifts to one single ciphertext letter, making frequency analysis trivial.',
        },
        {
          title: 'Word Structure Preserved',
          desc: 'Spaces and word lengths remain intact, leaking short words like A, I, THE, and AND immediately.',
        },
      ],
      drawbacks: [
        {
          title: 'Zero Key Secrecy Longevity',
          desc: 'Once an attacker intercepts even a single short sentence, the shift key is exposed across all future messages.',
        },
        {
          title: 'No Diffusion',
          desc: 'Changing one plaintext letter changes only one ciphertext letter at the exact same position.',
        },
        {
          title: 'No Integrity Protection',
          desc: 'Attackers can flip or inject shifted characters undetected without authentication tags.',
        },
      ],
      attacksIntro:
        'Because the keyspace is tiny and letter frequencies remain unchanged, Caesar Cipher collapses instantly under brute force, frequency analysis, or single-letter cribs.',
      attacks: [
        {
          method: 'Brute-Force (All 25 Shifts)',
          category: 'search',
          howItWorks:
            'An attacker prints all 25 possible shifts of the ciphertext and visually picks the single readable English output.',
          mitigation:
            'Do not use fixed single-shift ciphers; replace with polyalphabetic or modern AES-GCM encryption.',
        },
        {
          method: 'Single-Letter Frequency Analysis',
          category: 'statistical',
          howItWorks:
            'Matches the most common ciphertext letter to E, T, or A to compute k = (C_max - E) mod 26 immediately.',
          mitigation:
            'Use substitution + diffusion (like AES) or a true One-Time Pad so frequencies flatten completely.',
        },
        {
          method: 'Known-Plaintext Attack (1 Letter)',
          category: 'statistical',
          howItWorks:
            'Knowing a single pair (P, C) yields k = (C - P) mod 26, breaking the entire ciphertext at once.',
          mitigation:
            'Never reuse static shifts; modern ciphers require 128-bit keys resistant to known-plaintext recovery.',
        },
      ],
      algorithmsIntro:
        'Caesar Cipher sits at the root of monoalphabetic substitution and evolved into polyalphabetic and stream ciphers.',
      algorithms: [
        {
          name: 'ROT13',
          tier: 'manual',
          usage: 'Special case of Caesar with shift = 13 so encryption and decryption are identical.',
          securityLevel: 'None (Obfuscation only): Reversed trivially without guessing the key.',
          securityTone: 'low',
        },
        {
          name: 'Affine Cipher',
          tier: 'manual',
          usage: 'Generalizes Caesar with multiplication + shift: E(x) = (ax + b) mod 26.',
          securityLevel: 'Low: Only 312 possible keys; broken immediately by frequency analysis.',
          securityTone: 'low',
        },
        {
          name: 'Vigenère Cipher',
          tier: 'manual',
          usage: 'Applies a repeating keyword of multiple Caesar shifts across the plaintext.',
          securityLevel: 'Low (Modern): Broken via Kasiski examination and Index of Coincidence.',
          securityTone: 'low',
        },
        {
          name: 'Modern Stream Ciphers (ChaCha20)',
          tier: 'modern',
          usage: 'Replaces static shifts with a cryptographically random 256-bit keystream per message.',
          securityLevel: 'Cryptographically Secure (Very High): Resistant to brute-force and statistical analysis.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual: 'Low — even pencil-and-paper cryptanalysts can test all 25 shifts in under two minutes.',
        modern: 'Broken / Educational Only — cracked in microseconds via brute-force or chi-squared scoring.',
      },
    },
    challenges: [
      {
        id: 'caesar-1',
        title: '01. Classic Shift 3',
        mode: 'encrypt',
        prompt: 'Encrypt "HELLO WORLD" using Caesar Cipher with Shift = 3.',
        inputText: 'HELLO WORLD',
        shift: 3,
        hint: 'H(7)+3=K(10), E(4)+3=H(7), L(11)+3=O(14), O(14)+3=R(17). Space stays a space.',
      },
      {
        id: 'caesar-2',
        title: '02. Decrypt Field Dispatch',
        mode: 'decrypt',
        prompt: 'Decrypt "WKH HDJOH KDV ODQGHG" knowing Shift = 3.',
        inputText: 'WKH HDJOH KDV ODQGHG',
        shift: 3,
        hint: 'Subtract 3 from every letter: W(22)-3 = T(19), K(10)-3 = H(7), H(7)-3 = E(4)...',
      },
      {
        id: 'caesar-3',
        title: '03. ROT13 Self-Inverse',
        mode: 'encrypt',
        prompt: 'Apply Shift = 13 (ROT13) to "CRYPTOGRAPHY".',
        inputText: 'CRYPTOGRAPHY',
        shift: 13,
        hint: 'C(2)+13=15(P), R(17)+13=30≡4(E), Y(24)+13=37≡11(L)...',
      },
    ],
  },

  // ==========================================================================
  // 2. HILL CIPHER
  // ==========================================================================
  hill: {
    id: 'hill',
    name: 'Hill Cipher',
    tagline: 'Polygraphic Substitution · 2×2 & 3×3 Linear Algebra Modulo 26',
    heroTitleStart: 'Visualize',
    heroTitleHighlight: 'Hill Cipher',
    heroTitleEnd: 'Matrix Encryption',
    heroDescription:
      'Multiply 2-letter digraphs (2×2) or 3-letter trigraphs (3×3) by an invertible key matrix modulo 26, inspect the adjugate inverse K⁻¹, and trace every dot product.',
    presets: [
      {
        id: 'hill-help',
        label: 'HELP (Classic 2×2)',
        subtitle: 'Matrix [[3,3],[2,5]] · det=9',
        text: 'HELP',
        hillMatrix: [3, 3, 2, 5],
      },
      {
        id: 'hill-short',
        label: 'SHORT MESSAGE (2×2)',
        subtitle: 'Matrix [[5,8],[17,3]] · det=9',
        text: 'SHORT MESSAGE',
        hillMatrix: [5, 8, 17, 3],
      },
      {
        id: 'hill-cipher',
        label: 'LINEAR ALGEBRA (2×2)',
        subtitle: 'Matrix [[9,4],[5,7]] · det=17',
        text: 'LINEAR ALGEBRA',
        hillMatrix: [9, 4, 5, 7],
      },
      {
        id: 'hill-act-3x3',
        label: 'ACT (Classic 3×3)',
        subtitle: 'GYBNQKURP · det mod 26 = 25',
        text: 'ACT',
        hillMatrix: [6, 24, 1, 13, 16, 10, 20, 17, 15],
      },
      {
        id: 'hill-paymore-3x3',
        label: 'PAYMOREMONEY (3×3)',
        subtitle: '[[17,17,5],[21,18,21],[2,2,19]] · det=23',
        text: 'PAYMOREMONEY',
        hillMatrix: [17, 17, 5, 21, 18, 21, 2, 2, 19],
      },
    ],
    pythonFileName: 'hill_cipher.py',
    pythonSubtitle:
      'Pure Python 2×2 & 3×3 Hill cipher computing modular determinants, cofactor adjugate inverses, and vector multiplication mod 26.',
    pythonCode: `def mod_inv_26(a: int) -> int:
    a = a % 26
    for x in range(1, 26):
        if (a * x) % 26 == 1:
            return x
    raise ValueError("Determinant is not coprime to 26")


def matrix_det_inv_26(key: list[list[int]]) -> tuple[int, list[list[int]]]:
    n = len(key)
    if n == 2:
        (a, b), (c, d) = key
        det = (a * d - b * c) % 26
        inv_det = mod_inv_26(det)
        adj = [[d, -b], [-c, a]]
    else:  # 3x3 key matrix
        (a, b, c), (d, e, f), (g, h, i) = key
        det = (
            a * (e * i - f * h)
            - b * (d * i - f * g)
            + c * (d * h - e * g)
        ) % 26
        inv_det = mod_inv_26(det)
        adj = [
            [e * i - f * h, -(b * i - c * h), b * f - c * e],
            [-(d * i - f * g), a * i - c * g, -(a * f - c * d)],
            [d * h - e * g, -(a * h - b * g), a * e - b * d],
        ]
    inv_key = [[(inv_det * val) % 26 for val in row] for row in adj]
    return det, inv_key


def hill_encrypt(text: str, key: list[list[int]]) -> str:
    n = len(key)
    clean = "".join(ch for ch in text.upper() if ch.isalpha())
    if len(clean) % n != 0:
        clean += "X" * (n - len(clean) % n)

    out = []
    for i in range(0, len(clean), n):
        vec = [ord(clean[i + k]) - 65 for k in range(n)]
        for r in range(n):
            val = sum(key[r][c] * vec[c] for c in range(n)) % 26
            out.append(chr(val + 65))
    return "".join(out)


def hill_decrypt(cipher: str, key: list[list[int]]) -> str:
    _, inv_key = matrix_det_inv_26(key)
    return hill_encrypt(cipher, inv_key)`,
    pythonTabs: [
      {
        id: 'all',
        label: 'All Functions',
        range: null,
        explanation:
          'Complete 2×2 and 3×3 Hill cipher module verifying determinant invertibility mod 26, padding incomplete blocks with X, and decrypting via the cofactor adjugate inverse.',
      },
      {
        id: 'modinv',
        label: 'mod_inv_26()',
        range: [1, 6],
        explanation:
          'Finds x such that (det * x) % 26 == 1; only succeeds when det mod 26 is odd and not 13.',
      },
      {
        id: 'inverse',
        label: 'matrix_det_inv_26()',
        range: [9, 30],
        explanation:
          'Computes det(K) mod 26 and the transposed cofactor matrix (adjugate) for either a 2×2 or 3×3 key matrix.',
      },
      {
        id: 'encrypt',
        label: 'hill_encrypt()',
        range: [33, 45],
        explanation:
          'Groups letters into 2- or 3-element column vectors and multiplies each vector by K modulo 26.',
      },
      {
        id: 'decrypt',
        label: 'hill_decrypt()',
        range: [48, 50],
        explanation:
          'Computes K⁻¹ = det⁻¹ · adj(K) mod 26 and reuses the exact same matrix multiplication loop.',
      },
    ],
    pythonFooterNote:
      'Both 2×2 and 3×3 matrices are valid for Hill Cipher decryption only when gcd(det(K), 26) = 1 (det mod 26 ∈ {1,3,5,7,9,11,15,17,19,21,23,25}).',
    guideSteps: [
      {
        kicker: '01. Invertible Key',
        title: 'Choose 2×2 or 3×3 Key',
        body: 'Verify det(K) mod 26 is coprime to 26 (odd and not 13). Otherwise no inverse matrix exists and decryption is impossible.',
        highlight: true,
      },
      {
        kicker: '02. Block Vectors',
        title: 'Group Into Pairs or Triples',
        body: 'Clean input to A–Z, pad the final block with X to match 2 or 3 letters, and convert each block into a column vector.',
      },
      {
        kicker: '03. Matrix Multiply',
        title: 'Compute K × P mod 26',
        body: 'Each output letter mixes all 2 or 3 input letters in its block—3×3 matrices deliver stronger polygraphic diffusion.',
      },
      {
        kicker: '04. Adjugate Inverse',
        title: 'Decrypt Using K⁻¹ mod 26',
        body: 'Build the transposed cofactor matrix adj(K), scale by det⁻¹ mod 26, and multiply every ciphertext block vector.',
      },
    ],
    theory: {
      usesIntro:
        'Invented by Lester S. Hill in 1929, the Hill Cipher pioneered applying linear algebra and matrix multiplication to cryptography—forming a conceptual bridge toward modern block-cipher diffusion layers.',
      usesGroups: [
        {
          title: '1. Polygraphic Block Diffusion',
          items: [
            {
              heading: 'Hiding Single-Letter Frequencies.',
              text: 'Because each ciphertext character depends on multiple plaintext characters simultaneously, identical plaintext letters encrypt differently depending on neighbors.',
            },
            {
              heading: 'Mechanical & Algebraic Design.',
              text: 'Hill patented a geared mechanical cipher machine in 1929 to perform modular matrix multiplication physically.',
            },
          ],
        },
        {
          title: '2. Modern Linear Algebra & Cryptography Teaching',
          items: [
            {
              heading: 'Modular Matrix Inverses.',
              text: 'University discrete math and linear algebra courses use Hill Cipher to teach determinants, coprimality, and modular inverses in Z₂₆.',
            },
            {
              heading: 'Precursor to AES MixColumns.',
              text: 'Modern ciphers like AES apply invertible matrix multiplication over GF(2⁸) (MixColumns) directly inspired by Hill’s linear mixing.',
            },
          ],
        },
        {
          title: '3. Image & Multimedia Scrambling Research',
          items: [
            {
              heading: 'Pixel-Block Mixing.',
              text: 'Academic image-encryption studies combine Hill matrices over Z₂₅₆ with chaotic maps or XOR diffusion.',
            },
          ],
        },
      ],
      limitationsIntro:
        'Because Hill Cipher is purely linear over Z₂₆, it is completely vulnerable to known-plaintext attacks using basic Gaussian elimination.',
      weaknesses: [
        {
          title: 'Pure Linearity (Known-Plaintext Break)',
          desc: 'Knowing just n² plaintext-ciphertext pairs (only 4 letters / 2 digraphs for a 2×2 key!) lets an attacker solve C = K·P mod 26 directly for K.',
        },
        {
          title: 'Invertibility Constraint',
          desc: 'Many randomly chosen matrices are non-invertible mod 26 because gcd(det(K), 26) ≠ 1.',
        },
        {
          title: 'Zero Diffusion Beyond Block Size',
          desc: 'In a 2×2 Hill cipher, changing letter 1 only affects letters 1–2; blocks remain completely independent (ECB-like weakness).',
        },
      ],
      drawbacks: [
        {
          title: 'Slow Manual Calculation',
          desc: 'Computing 2×2 or 3×3 matrix products and modular inverses by hand is error-prone compared to grid transpositions.',
        },
        {
          title: 'All-Zero Vector Fixed Point',
          desc: 'The digraph "AA" ([0, 0]) always encrypts to "AA" ([0, 0]) because K × [0, 0]ᵀ = [0, 0]ᵀ!',
        },
      ],
      attacksIntro:
        'Hill Cipher’s mathematical linearity allows attackers with known plaintext pairs to invert the block matrix and recover the secret key matrix directly.',
      attacks: [
        {
          method: 'Known-Plaintext Matrix Inversion',
          category: 'statistical',
          howItWorks:
            'Given 2 linearly independent plaintext-ciphertext digraph pairs (P, C), compute K = C · P⁻¹ mod 26 directly.',
          mitigation:
            'Introduce non-linear S-boxes and round keys (like AES) so ciphertexts cannot be expressed as a single linear matrix.',
        },
        {
          method: 'Digraph Frequency Analysis (2×2)',
          category: 'statistical',
          howItWorks:
            'Common English digraphs (TH, HE, IN, ER) map deterministically to ciphertext pairs when the key matrix is small.',
          mitigation:
            'Increase block size and pair linear diffusion with non-linear substitution + CBC/CTR chaining modes.',
        },
        {
          method: 'Brute-Force Small Matrices',
          category: 'search',
          howItWorks:
            'A 2×2 matrix mod 26 has only ~157,248 invertible keys—exhaustively testable in milliseconds.',
          mitigation:
            'Never use standalone Hill Cipher for sensitive data; use 128-bit or 256-bit modern block ciphers.',
        },
      ],
      algorithmsIntro:
        'Linear diffusion over finite rings evolved from Hill’s 1929 matrix cipher into the MDS diffusion matrices inside modern AES.',
      algorithms: [
        {
          name: 'Hill Cipher (2×2 / 3×3)',
          tier: 'manual',
          usage: 'Multiplies fixed-size character vectors by an invertible integer matrix mod 26.',
          securityLevel: 'Low: Broken immediately if 2–3 digraph cribs are known.',
          securityTone: 'low',
        },
        {
          name: 'Affine Hill Cipher',
          tier: 'hybrid',
          usage: 'Adds a secret translation vector B: C = (K·P + B) mod 26 to eliminate the AA → AA fixed point.',
          securityLevel: 'Low to Moderate (Classical): Still linear and broken by 3 known plaintext pairs.',
          securityTone: 'moderate',
        },
        {
          name: 'AES MixColumns',
          tier: 'modern',
          usage: 'Multiplies 4-byte columns by a fixed MDS matrix over GF(2⁸) across 10–14 non-linear rounds.',
          securityLevel: 'Cryptographically Secure (Very High): Non-linear SubBytes + MixColumns prevent linear attacks.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual: 'Moderate against ciphertext-only manual analysis, but instantly broken by a short crib.',
        modern: 'Broken — linear algebra attacks recover the key matrix in milliseconds.',
      },
    },
    challenges: [
      {
        id: 'hill-1',
        title: '01. Classic 2×2 Encrypt',
        mode: 'encrypt',
        prompt: 'Encrypt "HELP" using Key Matrix [[3, 3], [2, 5]] (mod 26).',
        inputText: 'HELP',
        hillMatrix: [3, 3, 2, 5],
        hint: 'Pair 1: HE=[7,4] -> [3*7+3*4, 2*7+5*4] mod 26 = [7,8] = HI. Pair 2: LP=[11,15] -> AT.',
      },
      {
        id: 'hill-2',
        title: '02. Inverse Matrix Decrypt',
        mode: 'decrypt',
        prompt: 'Decrypt "HIAT" using Key Matrix [[3, 3], [2, 5]] (K⁻¹ = [[15, 17], [20, 9]]).',
        inputText: 'HIAT',
        hillMatrix: [3, 3, 2, 5],
        hint: 'Multiply [[15, 17], [20, 9]] by [7, 8] and [0, 19] modulo 26 to recover HELP.',
      },
      {
        id: 'hill-3',
        title: '03. Alternate 2×2 Key Matrix',
        mode: 'encrypt',
        prompt: 'Encrypt "CODE" using Key Matrix [[5, 8], [17, 3]] (mod 26).',
        inputText: 'CODE',
        hillMatrix: [5, 8, 17, 3],
        hint: 'CO=[2,14] -> [122, 76] mod 26 = [18, 24] = SY. DE=[3,4] -> VL.',
      },
      {
        id: 'hill-4',
        title: '04. Classic 3×3 Encrypt',
        mode: 'encrypt',
        prompt: 'Encrypt "ACT" using 3×3 Key Matrix [[6, 24, 1], [13, 16, 10], [20, 17, 15]] (GYBNQKURP).',
        inputText: 'ACT',
        hillMatrix: [6, 24, 1, 13, 16, 10, 20, 17, 15],
        hint: 'ACT = [0, 2, 19]ᵀ. Multiply each row by [0, 2, 19]ᵀ mod 26 -> [15, 14, 7] = POH.',
      },
      {
        id: 'hill-5',
        title: '05. Textbook 3×3 Decrypt',
        mode: 'decrypt',
        prompt: 'Decrypt "LNSHDLEWMTRW" using 3×3 Key Matrix [[17, 17, 5], [21, 18, 21], [2, 2, 19]].',
        inputText: 'LNSHDLEWMTRW',
        hillMatrix: [17, 17, 5, 21, 18, 21, 2, 2, 19],
        hint: 'det(K) ≡ 23 (mod 26), det⁻¹ = 17, K⁻¹ = [[4,9,15],[15,17,6],[24,0,17]]. Recovers PAYMOREMONEY.',
      },
    ],
  },

  // ==========================================================================
  // 3. SINGLE COLUMNAR TRANSPOSITION CIPHER
  // ==========================================================================
  'single-columnar': {
    id: 'single-columnar',
    name: 'Single Columnar Transposition',
    tagline: 'Classical Transposition · Single Keyword Grid (Spaces Preserved)',
    heroTitleStart: 'Visualize',
    heroTitleHighlight: 'Single Columnar',
    heroTitleEnd: 'Transposition',
    heroDescription:
      'Write plaintext row-by-row under one keyword, number columns alphabetically, and read top-to-bottom—preserving spaces with visible ⎵ markers and _ padding.',
    presets: [
      {
        id: 'sc-geeks',
        label: 'Geeks Dispatch',
        subtitle: 'Key HACK · Order [3, 1, 2, 4]',
        text: 'GEEKS FOR GEEKS',
        key1: 'HACK',
        padChar: '_',
      },
      {
        id: 'sc-attack',
        label: 'Attack at Dawn',
        subtitle: 'Key ZEBRA · Order [5, 3, 2, 4, 1]',
        text: 'ATTACK AT DAWN',
        key1: 'ZEBRA',
        padChar: '_',
      },
      {
        id: 'sc-apple',
        label: 'Duplicate Key Letters',
        subtitle: 'Key APPLE · Tie-Broken [1, 4, 5, 3, 2]',
        text: 'HELLO WORLD',
        key1: 'APPLE',
        padChar: '_',
      },
    ],
    pythonFileName: 'single_columnar_cipher.py',
    pythonSubtitle:
      'Exact single-pass columnar transposition module preserving spaces, using "_" padding, and supporting ragged decryption.',
    pythonCode: `import math


def get_order(key):
    indexed = sorted([(ch, i) for i, ch in enumerate(key)])
    order = [0] * len(key)
    for rank, (ch, orig_idx) in enumerate(indexed):
        order[orig_idx] = rank + 1
    return order


def encrypt_col(text, key, pad="_"):
    cols = len(key)
    rows = math.ceil(len(text) / cols)
    padded = text.ljust(rows * cols, pad)
    grid = [list(padded[r * cols : (r + 1) * cols]) for r in range(rows)]
    order = get_order(key)
    cipher = ""
    for rank in range(1, cols + 1):
        c_idx = order.index(rank)
        cipher += "".join(grid[r][c_idx] for r in range(rows))
    return cipher


def decrypt_col(cipher, key, pad="_"):
    cols = len(key)
    n = len(cipher)
    rows = math.ceil(n / cols)
    full_cols = n % cols or cols
    order = get_order(key)
    col_lengths = [rows if c < full_cols else rows - 1 for c in range(cols)]

    grid = [[""] * cols for _ in range(rows)]
    pos = 0
    for rank in range(1, cols + 1):
        c_idx = order.index(rank)
        for r in range(col_lengths[c_idx]):
            grid[r][c_idx] = cipher[pos]
            pos += 1

    raw = "".join(grid[r][c] for r in range(rows) for c in range(cols) if grid[r][c])
    return raw.rstrip(pad)`,
    pythonTabs: [
      {
        id: 'all',
        label: 'All Functions',
        range: null,
        explanation:
          'Single columnar transposition module keeping spaces intact, padding with "_", and reconstructing rows cleanly on decryption.',
      },
      {
        id: 'get_order',
        label: 'get_order()',
        range: [4, 9],
        explanation:
          'Ranks each key letter 1..cols alphabetically while preserving left-to-right order for repeated letters.',
      },
      {
        id: 'encrypt_col',
        label: 'encrypt_col()',
        range: [12, 22],
        explanation:
          'Fills a rows × cols rectangle row-by-row and concatenates columns in sorted rank order.',
      },
      {
        id: 'decrypt_col',
        label: 'decrypt_col()',
        range: [25, 42],
        explanation:
          'Slices the ciphertext back down each column by rank, reads row-by-row, and strips trailing padding.',
      },
    ],
    pythonFooterNote:
      'Single Columnar Transposition keeps every column’s vertical letters contiguous—which is why Double Columnar adds a second transposition pass.',
    guideSteps: [
      {
        kicker: '01. Keyword Grid',
        title: 'Write Text Across Columns',
        body: 'Place your message row-by-row beneath the keyword, preserving spaces (⎵) and padding empty tail cells with _.',
      },
      {
        kicker: '02. Rank Order',
        title: 'Sort Key Letters 1..N',
        body: 'Assign ranks alphabetically (e.g. HACK → 3, 1, 2, 4). Ties break left-to-right.',
        highlight: true,
      },
      {
        kicker: '03. Column Read',
        title: 'Read Down by Rank',
        body: 'Extract Column 1 top-to-bottom, then Column 2, and so on to produce the transposed ciphertext.',
      },
      {
        kicker: '04. Why Double Exists',
        title: 'Columns Stay Contiguous',
        body: 'Because each column stays together as one chunk in the ciphertext, attackers can slice and anagram columns.',
      },
    ],
    theory: {
      usesIntro:
        'Single Columnar Transposition was widely used in historical telegraphy and field ciphers, and remains a classic teaching bridge before introducing Double Columnar Transposition.',
      usesGroups: [
        {
          title: '1. Historical Telegraph & Field Use',
          items: [
            {
              heading: '19th–20th Century Telegraphy.',
              text: 'Used by diplomats and military units to scramble word order cleanly before Morse transmission.',
            },
            {
              heading: 'Low-Complexity Hand Cipher.',
              text: 'Requires only one short memorized keyword and a grid drawn on paper.',
            },
          ],
        },
        {
          title: '2. Stepping Stone to Double Columnar',
          items: [
            {
              heading: 'Demonstrating Permutation Limits.',
              text: 'Shows why a single transposition leaves vertical letter intervals exposed to anagramming.',
            },
            {
              heading: 'Foundation of Product Transposition.',
              text: 'Directly motivates running a second independent key pass (Double Columnar).',
            },
          ],
        },
      ],
      limitationsIntro:
        'Single Columnar Transposition leaves every column’s characters grouped together consecutively in the ciphertext, allowing rapid column-slicing attacks.',
      weaknesses: [
        {
          title: 'Contiguous Column Slices',
          desc: 'If an attacker guesses the number of columns (a divisor of ciphertext length), they can immediately cut the ciphertext into exact columns and slide them into order.',
        },
        {
          title: 'Unchanged Letter Frequencies',
          desc: 'All original letters and spaces remain untouched, exposing the language immediately.',
        },
      ],
      drawbacks: [
        {
          title: 'Brittle Against Dropped Characters',
          desc: 'Missing a single character shifts every subsequent column boundary and breaks decryption.',
        },
        {
          title: 'Small Keyspace for Short Keywords',
          desc: 'A 6-letter keyword has only 6! = 720 column permutations.',
        },
      ],
      attacksIntro:
        'Attackers break Single Columnar Transposition by testing factors of the ciphertext length and anagramming columns side-by-side.',
      attacks: [
        {
          method: 'Factorization & Column Anagramming',
          category: 'statistical',
          howItWorks:
            'Divides ciphertext length n by candidate column counts (e.g. 4, 5, 6), lays slices side-by-side, and swaps columns until English rows appear.',
          mitigation:
            'Apply a second columnar transposition with an unrelated key (Double Columnar) or use irregular padding.',
        },
        {
          method: 'Vowel-Distribution Alignment',
          category: 'statistical',
          howItWorks:
            'Checks whether each row receives ~40% vowels; wrong column counts skew row vowel ratios.',
          mitigation:
            'Combine transposition with substitution (product cipher) to flatten vowel ratios.',
        },
      ],
      algorithmsIntro:
        'Single Columnar Transposition inspired stronger multi-pass and irregular transposition ciphers.',
      algorithms: [
        {
          name: 'Rail Fence Cipher',
          tier: 'manual',
          usage: 'Simpler zig-zag transposition without a keyword permutation.',
          securityLevel: 'Very Low: Easily broken by testing rail depths 2..10.',
          securityTone: 'low',
        },
        {
          name: 'Single Columnar Transposition',
          tier: 'manual',
          usage: 'Single rectangular grid read in alphabetical keyword order.',
          securityLevel: 'Low: Broken quickly by factoring ciphertext length and anagramming columns.',
          securityTone: 'low',
        },
        {
          name: 'Double Columnar Transposition',
          tier: 'manual',
          usage: 'Runs Single Columnar twice with two independent keys to scatter contiguous slices.',
          securityLevel: 'High (Manual) / Low (Modern): Significantly stronger than single pass.',
          securityTone: 'moderate',
        },
      ],
      securitySummary: {
        manual: 'Low to Moderate — solvable by hand once the column count is guessed.',
        modern: 'Broken — cracked in milliseconds by testing column counts and bigram scoring.',
      },
    },
    challenges: [
      {
        id: 'sc-1',
        title: '01. Encrypt with Key HACK',
        mode: 'encrypt',
        prompt: 'Encrypt "GEEKS FOR GEEKS" (15 chars) using Single Columnar with Key = HACK and pad "_".',
        inputText: 'GEEKS FOR GEEKS',
        key1: 'HACK',
        padChar: '_',
        hint: 'HACK has rank order [3, 1, 2, 4]. Grid has 4 rows × 4 cols with 1 trailing "_".',
      },
      {
        id: 'sc-2',
        title: '02. Decrypt Single Columnar',
        mode: 'decrypt',
        prompt: 'Decrypt "E  KEFGSGSREKOE_" knowing Key = HACK and pad "_".',
        inputText: 'E  KEFGSGSREKOE_',
        key1: 'HACK',
        padChar: '_',
        hint: 'Split the 16 chars into 4 columns of height 4 (A="E  K", C="EFGS", H="GSRE", K="KOE_"), place into H-A-C-K order, and trim trailing "_".',
      },
      {
        id: 'sc-3',
        title: '03. Duplicate-Letter Tie Break',
        mode: 'encrypt',
        prompt: 'Encrypt "HELLO WORLD" (11 chars) with Key = APPLE and pad "_".',
        inputText: 'HELLO WORLD',
        key1: 'APPLE',
        padChar: '_',
        hint: 'APPLE ranks are A(1) P(4) P(5) L(3) E(2) -> read cols 0, 4, 3, 1, 2.',
      },
    ],
  },

  // ==========================================================================
  // 4. ONE-TIME PAD (OTP)
  // ==========================================================================
  otp: {
    id: 'otp',
    name: 'One-Time Pad (OTP)',
    tagline: 'Information-Theoretic Secrecy · Non-Repeating Random Key',
    heroTitleStart: 'Explore',
    heroTitleHighlight: 'One-Time Pad',
    heroTitleEnd: 'Perfect Secrecy',
    heroDescription:
      'Pair every plaintext letter with an independent random key letter modulo 26. Generate true random keys via Web Crypto and verify why key reuse breaks secrecy.',
    presets: [
      {
        id: 'otp-hello',
        label: 'Classic HELLO / XMCKL',
        subtitle: '5 letters · Key XMCKL -> EQNVZ',
        text: 'HELLO',
        key1: 'XMCKL',
      },
      {
        id: 'otp-dispatch',
        label: 'Field Message',
        subtitle: '14 chars · Matching Random Pad',
        text: 'ATTACK AT DAWN',
        key1: 'QWRTYUIOPASD',
      },
      {
        id: 'otp-secret',
        label: 'Secret Code',
        subtitle: '10 letters · Key ZXKLMNQPWR',
        text: 'SECRETCODE',
        key1: 'ZXKLMNQPWR',
      },
    ],
    pythonFileName: 'one_time_pad.py',
    pythonSubtitle:
      'Python One-Time Pad using cryptographically secure secrets.choice() key generation and modulo-26 letter addition.',
    pythonCode: `import secrets


def generate_otp_key(length: int) -> str:
    alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    return "".join(secrets.choice(alphabet) for _ in range(length))


def otp_encrypt(plaintext: str, key: str) -> str:
    clean_key = [ch for ch in key.upper() if ch.isalpha()]
    alpha_count = sum(1 for ch in plaintext if ch.isalpha())
    if len(clean_key) < alpha_count:
        raise ValueError("OTP key must be at least as long as plaintext letters")

    out, k_idx = [], 0
    for ch in plaintext:
        if ch.isalpha():
            base = 65 if ch.isupper() else 97
            p = ord(ch) - base
            k = ord(clean_key[k_idx]) - 65
            out.append(chr(((p + k) % 26) + base))
            k_idx += 1
        else:
            out.append(ch)
    return "".join(out)


def otp_decrypt(ciphertext: str, key: str) -> str:
    clean_key = [ch for ch in key.upper() if ch.isalpha()]
    out, k_idx = [], 0
    for ch in ciphertext:
        if ch.isalpha():
            base = 65 if ch.isupper() else 97
            c = ord(ch) - base
            k = ord(clean_key[k_idx]) - 65
            out.append(chr(((c - k) % 26) + base))
            k_idx += 1
        else:
            out.append(ch)
    return "".join(out)`,
    pythonTabs: [
      {
        id: 'all',
        label: 'All Functions',
        range: null,
        explanation:
          'Complete One-Time Pad module enforcing key length >= message length, secure random pad generation, and exact mod-26 reversal.',
      },
      {
        id: 'keygen',
        label: 'generate_otp_key()',
        range: [4, 6],
        explanation:
          'Uses Python’s cryptographic CSPRNG (secrets.choice) rather than predictable pseudo-random generators.',
      },
      {
        id: 'encrypt',
        label: 'otp_encrypt()',
        range: [9, 25],
        explanation:
          'Consumes one unique key letter per alphabetic character without ever repeating the key.',
      },
      {
        id: 'decrypt',
        label: 'otp_decrypt()',
        range: [28, 40],
        explanation:
          'Subtracts each pad letter modulo 26 to recover the exact plaintext.',
      },
    ],
    pythonFooterNote:
      'Claude Shannon proved in 1949 that OTP achieves perfect secrecy ONLY when the key is truly random, ≥ plaintext length, kept secret, and never reused.',
    guideSteps: [
      {
        kicker: '01. Key Length Rule',
        title: 'Key ≥ Plaintext Length',
        body: 'Unlike Vigenère, a One-Time Pad key never repeats—every letter needs its own independent random shift.',
        highlight: true,
      },
      {
        kicker: '02. True Randomness',
        title: 'Unpredictable Pad Bytes',
        body: 'Each pad character must be uniformly random (generated via hardware entropy or crypto.getRandomValues).',
      },
      {
        kicker: '03. Modular Addition',
        title: 'Compute (P + K) mod 26',
        body: 'Adding a uniform random number mod 26 makes every possible ciphertext letter equally likely regardless of plaintext.',
      },
      {
        kicker: '04. Never Reuse Pads',
        title: 'Zero Key Reuse Tolerance',
        body: 'Using the same pad twice (a Two-Time Pad) leaks C1 − C2 = P1 − P2, enabling immediate crib-dragging.',
      },
    ],
    theory: {
      usesIntro:
        'The One-Time Pad is the only cipher mathematically proven to provide perfect information-theoretic secrecy—used historically for diplomatic hotlines and covert intelligence channels.',
      usesGroups: [
        {
          title: '1. Diplomatic & Cold War Channels',
          items: [
            {
              heading: 'Washington–Moscow Hotline.',
              text: 'Used OTP tape cartridges so neither superpower could break intercepted traffic even with unlimited compute.',
            },
            {
              heading: 'Numbers Stations & Agent Pads.',
              text: 'Agents carried tiny paper pads of random 5-digit groups, burning each sheet immediately after a single use.',
            },
          ],
        },
        {
          title: '2. Theoretical Foundation of Modern Cryptography',
          items: [
            {
              heading: 'Shannon’s Perfect Secrecy Proof.',
              text: 'Demonstrated that given only ciphertext C, every plaintext of the same length has the exact same posterior probability.',
            },
            {
              heading: 'Model for Stream Ciphers.',
              text: 'Modern stream ciphers (ChaCha20, AES-CTR) mimic OTP by stretching a 256-bit secret seed into a huge pseudorandom keystream.',
            },
          ],
        },
      ],
      limitationsIntro:
        'While mathematically unbreakable in theory, OTP is rarely practical for everyday networks because sharing and protecting massive single-use keys is as hard as sending the message securely.',
      weaknesses: [
        {
          title: 'Key Reuse Catastrophe (Two-Time Pad)',
          desc: 'If the same pad is used twice, subtracting ciphertexts cancels the key completely (C1 − C2 = P1 − P2), famously exploited by the Venona project.',
        },
        {
          title: 'Non-Random Pads Break Secrecy',
          desc: 'Using book passages, weak PRNGs, or human-chosen phrases destroys uniform distribution and opens statistical attacks.',
        },
      ],
      drawbacks: [
        {
          title: 'Impractical Key Distribution',
          desc: 'Encrypting 1 GB of data requires securely pre-sharing 1 GB of random key material offline.',
        },
        {
          title: 'No Built-in Authentication',
          desc: 'An attacker can flip bits/letters predictably if they know the plaintext position without detection unless a MAC is added.',
        },
      ],
      attacksIntro:
        'No mathematical attack can break a properly used One-Time Pad; every real-world break exploits implementation mistakes like pad reuse or predictable key generation.',
      attacks: [
        {
          method: 'Two-Time Pad / Crib Dragging',
          category: 'statistical',
          howItWorks:
            'Combines two ciphertexts encrypted under the same pad (C1 − C2 = P1 − P2) and slides common words ("THE ", "AND ") across to reveal both messages.',
          mitigation:
            'Destroy each key sheet immediately after one encryption; never reuse any portion of a pad.',
        },
        {
          method: 'Weak PRNG / Human-Pattern Attack',
          category: 'search',
          howItWorks:
            'Recovers the seed or exploits non-uniform key frequencies when keys come from weak random functions or typed sentences.',
          mitigation:
            'Always generate keys with a CSPRNG (secrets / crypto.getRandomValues) or physical hardware entropy.',
        },
      ],
      algorithmsIntro:
        'The One-Time Pad sits at the theoretical ceiling of secrecy while inspiring practical stream ciphers and Quantum Key Distribution.',
      algorithms: [
        {
          name: 'One-Time Pad (Vernam / Mod-26)',
          tier: 'manual',
          usage: 'Combines plaintext with an equal-length, truly random, single-use key.',
          securityLevel: 'Unbreakable (Information-Theoretic): Zero statistical leakage if all 4 OTP rules hold.',
          securityTone: 'very-high',
        },
        {
          name: 'Vigenère Cipher',
          tier: 'manual',
          usage: 'Repeats a short keyword cyclically instead of using a full-length random pad.',
          securityLevel: 'Low: Repetition leaks key length via Kasiski and Index of Coincidence.',
          securityTone: 'low',
        },
        {
          name: 'ChaCha20 / AES-CTR Stream Mode',
          tier: 'modern',
          usage: 'Uses a short 256-bit key + unique nonce to produce a fast OTP-like keystream.',
          securityLevel: 'Cryptographically Secure (Very High): Practical replacement for OTP in HTTPS/TLS.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual: 'Unbreakable — even brute-force yields every possible English sentence equally.',
        modern: 'Unbreakable against quantum or classical computers when key rules are strictly honored.',
      },
    },
    challenges: [
      {
        id: 'otp-1',
        title: '01. Classic HELLO / XMCKL',
        mode: 'encrypt',
        prompt: 'Encrypt "HELLO" using OTP Key = "XMCKL".',
        inputText: 'HELLO',
        key1: 'XMCKL',
        hint: 'H(7)+X(23)=30≡4(E), E(4)+M(12)=16(Q), L(11)+C(2)=13(N), L(11)+K(10)=21(V), O(14)+L(11)=25(Z).',
      },
      {
        id: 'otp-2',
        title: '02. Decrypt OTP Ciphertext',
        mode: 'decrypt',
        prompt: 'Decrypt "EQNVZ" using OTP Key = "XMCKL".',
        inputText: 'EQNVZ',
        key1: 'XMCKL',
        hint: 'Subtract each key letter mod 26: E(4)−X(23) = −19 ≡ 7 (H)...',
      },
      {
        id: 'otp-3',
        title: '03. Full-Word Pad Encryption',
        mode: 'encrypt',
        prompt: 'Encrypt "ATTACK" using OTP Key = "LEMONS".',
        inputText: 'ATTACK',
        key1: 'LEMONS',
        hint: 'A(0)+L(11)=L(11), T(19)+E(4)=X(23), T(19)+M(12)=31≡5(F)...',
      },
    ],
  },

  // ==========================================================================
  // 5. XOR CIPHER
  // ==========================================================================
  xor: {
    id: 'xor',
    name: 'XOR Cipher',
    tagline: 'Bitwise Exclusive-OR · 8-Bit Binary Gate & Hex Ciphertext',
    heroTitleStart: 'Inspect',
    heroTitleHighlight: 'XOR Cipher',
    heroTitleEnd: 'Bitwise Logic',
    heroDescription:
      'XOR every ASCII character byte with a repeating key byte. View exact 8-bit binary alignment, hexadecimal output, and why applying the same XOR key twice restores plaintext.',
    presets: [
      {
        id: 'xor-hi',
        label: 'Single-Byte Key',
        subtitle: 'Text "HI" · Key "K" -> 03 02',
        text: 'HI',
        key1: 'K',
      },
      {
        id: 'xor-hello',
        label: 'Repeating Key XOR',
        subtitle: 'Text "HELLO WORLD" · Key "KEY"',
        text: 'HELLO WORLD',
        key1: 'KEY',
      },
      {
        id: 'xor-secret',
        label: 'Network Payload',
        subtitle: 'Text "CIPHER LAB" · Key "XOR"',
        text: 'CIPHER LAB',
        key1: 'XOR',
      },
    ],
    pythonFileName: 'xor_cipher.py',
    pythonSubtitle:
      'Python XOR cipher returning clean hexadecimal ciphertext so non-printable XOR bytes never get corrupted.',
    pythonCode: `def xor_encrypt_hex(plaintext: str, key: str) -> str:
    if not key:
        raise ValueError("Key must not be empty")
    key_bytes = key.encode("utf-8")
    out_hex = []
    for i, b in enumerate(plaintext.encode("utf-8")):
        cipher_byte = b ^ key_bytes[i % len(key_bytes)]
        out_hex.append(f"{cipher_byte:02X}")
    return " ".join(out_hex)


def xor_decrypt_hex(hex_cipher: str, key: str) -> str:
    if not key:
        raise ValueError("Key must not be empty")
    raw_bytes = bytes.fromhex(hex_cipher.replace(" ", ""))
    key_bytes = key.encode("utf-8")
    plain_bytes = bytes(
        b ^ key_bytes[i % len(key_bytes)] for i, b in enumerate(raw_bytes)
    )
    return plain_bytes.decode("utf-8")


if __name__ == "__main__":
    c = xor_encrypt_hex("HELLO WORLD", "KEY")
    print("Hex Cipher:", c)
    print("Decrypted: ", xor_decrypt_hex(c, "KEY"))`,
    pythonTabs: [
      {
        id: 'all',
        label: 'All Functions',
        range: null,
        explanation:
          'Complete XOR cipher module encoding output bytes as spaced Hex pairs and reversing them with the exact same ^ operator.',
      },
      {
        id: 'encrypt',
        label: 'xor_encrypt_hex()',
        range: [1, 9],
        explanation:
          'XORs each byte with key_bytes[i % len(key)] and formats the resulting byte as a 2-digit uppercase hex string.',
      },
      {
        id: 'decrypt',
        label: 'xor_decrypt_hex()',
        range: [12, 20],
        explanation:
          'Parses hex pairs back into bytes and applies the identical XOR key to recover the original UTF-8 string.',
      },
    ],
    pythonFooterNote:
      'Because XOR often produces non-printable control bytes (0x00–0x1F), representing ciphertext in hexadecimal preserves every bit losslessly.',
    guideSteps: [
      {
        kicker: '01. ASCII to 8-Bit Binary',
        title: 'Convert Bytes to Bits',
        body: 'Each character becomes an 8-bit byte (e.g. "H" = 72 = 01001000) alongside the repeating key byte.',
      },
      {
        kicker: '02. Exclusive-OR Gate',
        title: 'Apply Bitwise ⊕',
        body: 'Matching bits become 0 (1⊕1=0, 0⊕0=0); differing bits become 1 (1⊕0=1).',
        highlight: true,
      },
      {
        kicker: '03. Hex Output',
        title: 'Format Safely as Hex',
        body: 'Since 0x48 ⊕ 0x4B = 0x03 (a non-printable byte), formatting as Hex keeps every encrypted byte visible and copyable.',
      },
      {
        kicker: '04. Self-Inverse Symmetry',
        title: '(P ⊕ K) ⊕ K = P',
        body: 'XORing ciphertext with the exact same key flips the same bit positions back, restoring plaintext identically.',
      },
    ],
    theory: {
      usesIntro:
        'Bitwise XOR is the fundamental mixing gate inside nearly all modern stream ciphers, block cipher modes (AES-CTR, CBC), RAID parity, and software obfuscation.',
      usesGroups: [
        {
          title: '1. Modern Encryption Primitives',
          items: [
            {
              heading: 'Stream Cipher Keystream Mixing.',
              text: 'AES-CTR and ChaCha20 generate a cryptographic keystream and combine it with plaintext strictly using XOR.',
            },
            {
              heading: 'Feistel Networks & S-Boxes.',
              text: 'DES, Blowfish, and AES AddRoundKey mix secret subkeys into state blocks using fast single-cycle XOR gates.',
            },
          ],
        },
        {
          title: '2. Security Analysis & Systems',
          items: [
            {
              heading: 'Malware De-Obfuscation & CTFs.',
              text: 'Reverse engineers routinely crack single-byte and repeating-key XOR payloads embedded inside binaries and CTF challenges.',
            },
            {
              heading: 'RAID Parity & Checksums.',
              text: 'Storage arrays compute P = D1 ⊕ D2 so any missing disk can be reconstructed from surviving drives.',
            },
          ],
        },
      ],
      limitationsIntro:
        'A standalone repeating-key XOR cipher is trivially broken by Hamming distance key-length detection, single-byte frequency scoring, and known-plaintext key recovery.',
      weaknesses: [
        {
          title: 'Known-Plaintext Recovers Key Directly',
          desc: 'Because P ⊕ C = K, knowing just a few bytes of header (e.g. "HTTP" or "{") exposes the key bytes immediately.',
        },
        {
          title: 'Repeating-Key Periodicity',
          desc: 'Normalized Hamming distance across block slices reveals the exact key length, splitting the problem into independent single-byte XORs.',
        },
        {
          title: 'Null-Byte Key Leakage',
          desc: 'Wherever plaintext contains 0x00 bytes, ciphertext outputs the raw key byte itself (0x00 ⊕ K = K).',
        },
      ],
      drawbacks: [
        {
          title: 'Non-Printable Output Bytes',
          desc: 'Raw XOR bytes include control characters and null terminators, requiring Hex or Base64 encoding for text transport.',
        },
        {
          title: 'Malleable Ciphertext',
          desc: 'Flipping bit i in ciphertext flips the exact same bit i in decrypted plaintext without triggering an error.',
        },
      ],
      attacksIntro:
        'Repeating-key XOR falls to automated Hamming-distance splitting and English ASCII scoring in milliseconds.',
      attacks: [
        {
          method: 'Hamming Distance + Byte Frequency',
          category: 'statistical',
          howItWorks:
            'Finds the key length minimizing normalized Hamming distance between chunks, then brute-forces each 0..255 key byte using English ASCII scores.',
          mitigation:
            'Never repeat a short XOR key; use a unique nonce with ChaCha20 or AES-GCM to generate a non-repeating keystream.',
        },
        {
          method: 'Known-Plaintext XOR (P ⊕ C = K)',
          category: 'statistical',
          howItWorks:
            'XORs known file headers or JSON prefixes against the ciphertext to extract the repeating key directly.',
          mitigation:
            'Use a cryptographic stream cipher or authenticated block mode so keystream bytes never repeat across messages.',
        },
      ],
      algorithmsIntro:
        'XOR powers everything from textbook single-byte puzzles to authenticated modern encryption.',
      algorithms: [
        {
          name: 'Repeating-Key XOR',
          tier: 'manual',
          usage: 'Cycles a short ASCII key across plaintext bytes via bitwise XOR.',
          securityLevel: 'Low: Broken in milliseconds via Hamming distance + byte-frequency scoring.',
          securityTone: 'low',
        },
        {
          name: 'Vernam Bitwise OTP',
          tier: 'hybrid',
          usage: 'XORs plaintext bits with a truly random, single-use, equal-length key.',
          securityLevel: 'Unbreakable (Information-Theoretic) if key is truly random and never reused.',
          securityTone: 'very-high',
        },
        {
          name: 'AES-GCM / ChaCha20-Poly1305',
          tier: 'modern',
          usage: 'XORs plaintext with a CSPRNG-grade keystream and attaches an authentication tag.',
          securityLevel: 'Cryptographically Secure (Very High): Protects confidentiality and prevents bit-flipping.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual: 'Low — single-byte XOR can even be tested across 256 bytes or common ASCII masks.',
        modern: 'Broken (Repeating Key) — cracked in milliseconds; only secure when paired with a true CSPRNG keystream.',
      },
    },
    challenges: [
      {
        id: 'xor-1',
        title: '01. Single-Byte XOR to Hex',
        mode: 'encrypt',
        prompt: 'Encrypt "HI" using XOR Key = "K" (write space-separated uppercase Hex).',
        inputText: 'HI',
        key1: 'K',
        hint: 'H=0x48 (01001000) ^ K=0x4B (01001011) = 0x03. I=0x49 ^ 0x4B = 0x02 -> "03 02".',
      },
      {
        id: 'xor-2',
        title: '02. Decrypt Hex Bytes',
        mode: 'decrypt',
        prompt: 'Decrypt Hex "03 02" knowing XOR Key = "K".',
        inputText: '03 02',
        key1: 'K',
        hint: '0x03 ^ 0x4B = 0x48 ("H"), 0x02 ^ 0x4B = 0x49 ("I").',
      },
      {
        id: 'xor-3',
        title: '03. Repeating Key XOR',
        mode: 'encrypt',
        prompt: 'Encrypt "XOR" using XOR Key = "KEY" (uppercase Hex).',
        inputText: 'XOR',
        key1: 'KEY',
        hint: 'X(0x58)^K(0x4B)=13, O(0x4F)^E(0x45)=0A, R(0x52)^Y(0x59)=0B -> "13 0A 0B".',
      },
    ],
  },

  // ==========================================================================
  // 6. RAIL FENCE CIPHER
  // ==========================================================================
  'rail-fence': {
    id: 'rail-fence',
    name: 'Rail Fence Cipher',
    tagline: 'Classical Zigzag Transposition · Diagonal Rail Permutation',
    heroTitleStart: 'Master',
    heroTitleHighlight: 'Rail Fence Cipher',
    heroTitleEnd: 'Zigzag Rails',
    heroDescription:
      'Enter any plaintext or ciphertext with spaces preserved, pick the number of rails, and watch characters bounce diagonally across the fence during encryption and decryption.',
    presets: [
      {
        id: 'rf-discovered',
        label: 'Classic Field Message',
        subtitle: '3 Rails · WE ARE DISCOVERED FLEE AT ONCE',
        text: 'WE ARE DISCOVERED FLEE AT ONCE',
        rails: 3,
      },
      {
        id: 'rf-hello',
        label: 'Quick Zigzag Demo',
        subtitle: '3 Rails · HELLO WORLD',
        text: 'HELLO WORLD',
        rails: 3,
      },
      {
        id: 'rf-wall',
        label: 'Four-Rail Dispatch',
        subtitle: '4 Rails · DEFEND THE EAST WALL',
        text: 'DEFEND THE EAST WALL',
        rails: 4,
      },
    ],
    pythonFileName: 'rail_fence_cipher.py',
    pythonSubtitle:
      'Exact Python implementation preserving spaces across zigzag rails for lossless round-trip encryption and decryption.',
    pythonCode: `def rail_fence_encrypt(text: str, rails: int) -> str:
    if rails < 2 or not text:
        return text
    fence = [[] for _ in range(rails)]
    row, direction = 0, 1
    for ch in text:
        fence[row].append(ch)
        if row == 0:
            direction = 1
        elif row == rails - 1:
            direction = -1
        row += direction
    return "".join("".join(rail) for rail in fence)


def rail_fence_decrypt(ciphertext: str, rails: int) -> str:
    if rails < 2 or not ciphertext:
        return ciphertext
    n = len(ciphertext)
    pattern = []
    row, direction = 0, 1
    for _ in range(n):
        pattern.append(row)
        if row == 0:
            direction = 1
        elif row == rails - 1:
            direction = -1
        row += direction

    grid = [[None] * n for _ in range(rails)]
    idx = 0
    for r in range(rails):
        for c in range(n):
            if pattern[c] == r:
                grid[r][c] = ciphertext[idx]
                idx += 1

    return "".join(grid[pattern[c]][c] for c in range(n))


if __name__ == "__main__":
    msg = "WE ARE DISCOVERED FLEE AT ONCE"
    c = rail_fence_encrypt(msg, 3)
    print("Encrypted:", repr(c))
    print("Decrypted:", repr(rail_fence_decrypt(c, 3)))`,
    pythonTabs: [
      {
        id: 'all',
        label: 'All Functions',
        range: null,
        explanation:
          'Complete Rail Fence transposition module using a bouncing row cursor (0 → rails-1 → 0) with exact space preservation.',
      },
      {
        id: 'encrypt',
        label: 'rail_fence_encrypt()',
        range: [1, 13],
        explanation:
          'Appends each character to the current rail, reversing direction at the top (0) and bottom (rails - 1) boundaries, then joins all rails.',
      },
      {
        id: 'decrypt',
        label: 'rail_fence_decrypt()',
        range: [16, 38],
        explanation:
          'Reconstructs the exact zigzag rail indices, fills each rail left-to-right from ciphertext, and reads along the zigzag path to restore plaintext.',
      },
    ],
    pythonFooterNote:
      'Every character—including spaces—occupies one column in the zigzag path, guaranteeing exact length-preserving round-trip decryption.',
    guideSteps: [
      {
        kicker: '01. Choose Rail Depth',
        title: 'Set the Number of Rails (k)',
        body: 'The secret key is a single integer k ≥ 2 specifying how many horizontal rows form the zigzag fence.',
      },
      {
        kicker: '02. Write Diagonally',
        title: 'Bounce Top to Bottom',
        body: 'Place characters one column at a time moving down from Rail 1 to Rail k, then back up to Rail 1, repeating until the message ends.',
        highlight: true,
      },
      {
        kicker: '03. Read Row by Row',
        title: 'Flatten the Rails',
        body: 'Read every non-empty character on Rail 1 left-to-right, followed immediately by Rail 2, Rail 3, and so on to produce ciphertext.',
      },
      {
        kicker: '04. Reverse Zigzag Fill',
        title: 'Rebuild & Trace Path',
        body: 'Mark the zigzag cells for the ciphertext length, slice ciphertext row-by-row into those marked slots, and read diagonally to recover plaintext.',
      },
    ],
    theory: {
      usesIntro:
        'The Rail Fence Cipher (also called the Zigzag Cipher) is one of the earliest classical transposition ciphers—used historically for rapid field signaling and widely taught today as an intuitive introduction to permutation cryptography.',
      usesGroups: [
        {
          title: '1. Historical & Educational Use',
          items: [
            {
              heading: 'Quick Pencil-and-Paper Scrambling.',
              text: 'Easy to execute manually on lined paper without cipher wheels, lookup tables, or modular arithmetic.',
            },
            {
              heading: 'Cryptography Fundamentals.',
              text: 'Demonstrates pure transposition—preserving every character frequency identically while altering letter adjacency.',
            },
          ],
        },
        {
          title: '2. Puzzles & Lightweight Obfuscation',
          items: [
            {
              heading: 'CTFs & Logic Competitions.',
              text: 'Frequently featured in beginner Capture-The-Flag challenges, geocaching puzzles, and escape rooms.',
            },
            {
              heading: 'Chained Classical Ciphers.',
              text: 'Historically combined with substitution steps (like Caesar or Vigenère) to mask both frequency and adjacency.',
            },
          ],
        },
      ],
      limitationsIntro:
        'Because the entire secret key is a single small integer (the number of rails), the Rail Fence Cipher offers virtually no real-world confidentiality against modern attackers.',
      weaknesses: [
        {
          title: 'Tiny Keyspace',
          desc: 'For a message of length n, there are only n − 1 possible rail counts (and practically 2 to 10 rails), making exhaustive brute-force instant.',
        },
        {
          title: 'Unchanged Letter Frequencies',
          desc: 'Transposition never modifies characters, so single-letter frequency counts match plain English exactly.',
        },
      ],
      drawbacks: [
        {
          title: 'Predictable Wave Period',
          desc: 'Characters repeat a fixed cycle length of 2 × (rails − 1), allowing cryptanalysts to spot spacing patterns quickly.',
        },
        {
          title: 'No Key Variety or Authentication',
          desc: 'Lacks keyword complexity or integrity checks—any intercepted ciphertext can be altered or tested in milliseconds.',
        },
      ],
      attacksIntro:
        'Rail Fence ciphertext can be broken almost instantaneously by trying every feasible rail depth and scoring candidate outputs for readable English.',
      attacks: [
        {
          method: 'Exhaustive Rail Brute-Force',
          category: 'search',
          howItWorks:
            'Runs decryption for k = 2, 3, 4, ..., n − 1 and checks each output against an English dictionary or n-gram scorer.',
          mitigation:
            'Replace Rail Fence with Double Columnar Transposition for study, or AES-GCM / ChaCha20 for real security.',
        },
        {
          method: 'Cycle Period / Anagramming Analysis',
          category: 'statistical',
          howItWorks:
            'Uses the wave period 2(k − 1) to align characters from top and bottom rails and reconstruct bigrams and common words.',
          mitigation:
            'Combine permutation with strong substitution and multiple rounds, or use modern authenticated block/stream ciphers.',
        },
      ],
      algorithmsIntro:
        'Comparing Rail Fence against deeper transposition methods and modern ciphers highlights why multi-round mixing and large keyspaces matter.',
      algorithms: [
        {
          name: 'Rail Fence Cipher (Zigzag)',
          tier: 'manual',
          usage: 'Single diagonal zigzag permutation controlled by one integer rail count k.',
          securityLevel: 'Very Low: Easily brute-forced by testing k = 2..20 in microseconds.',
          securityTone: 'low',
        },
        {
          name: 'Double Columnar Transposition',
          tier: 'hybrid',
          usage: 'Applies two independent keyword-ordered column permutations back-to-back.',
          securityLevel: 'High (Manual) / Broken (Modern): Vastly stronger than single zigzag rails.',
          securityTone: 'moderate',
        },
        {
          name: 'AES-256-GCM',
          tier: 'modern',
          usage: 'Combines multi-round permutation (ShiftRows/MixColumns), nonlinear substitution, and authentication.',
          securityLevel: 'Cryptographically Secure (Very High): Global standard for protecting sensitive data.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual: 'Very Low — trivially solved by hand for small rail counts (k = 2, 3, 4).',
        modern: 'Broken Instantly — all rail depths tested in under a millisecond.',
      },
    },
    challenges: [
      {
        id: 'rf-1',
        title: '01. Classic 3-Rail Greeting',
        mode: 'encrypt',
        prompt: 'Encrypt "HELLO" using 3 rails (exact zigzag read order).',
        inputText: 'HELLO',
        rails: 3,
        hint: 'Rail 1: H, O | Rail 2: E, L | Rail 3: L → combine as "HOELL".',
      },
      {
        id: 'rf-2',
        title: '02. Decrypt 3-Rail Word',
        mode: 'decrypt',
        prompt: 'Decrypt "HOELL" knowing the cipher used 3 rails.',
        inputText: 'HOELL',
        rails: 3,
        hint: '5 chars on 3 rails give counts [2, 2, 1]: Rail 1="HO", Rail 2="EL", Rail 3="L". Read zigzag → "HELLO".',
      },
      {
        id: 'rf-3',
        title: '03. Encrypt with Spaces (3 Rails)',
        mode: 'encrypt',
        prompt: 'Encrypt "HI THERE" using 3 rails (preserve spaces as normal characters).',
        inputText: 'HI THERE',
        rails: 3,
        hint: 'Columns 0..7 map to rails [0,1,2,1,0,1,2,1]. Read Rail 0, then 1, then 2.',
      },
    ],
  },
};
