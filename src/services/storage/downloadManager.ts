import ReactNativeBlobUtil from 'react-native-blob-util';
import { storage } from './storage';
import { STORAGE_KEYS } from '@constants/config';
import type { EditionDetail, LanguageName } from '@app-types/epaper';
import type { DownloadedEdition } from '@app-types/reader';

const { fs } = ReactNativeBlobUtil;
const BASE_DIR = `${fs.dirs.DocumentDir}/vm-editions`;

const keyOf = (date: string, language: LanguageName) => `${date}__${language}`;
const dirOf = (date: string, language: LanguageName) =>
  `${BASE_DIR}/${keyOf(date, language)}`;

type Registry = Record<string, DownloadedEdition>;

const readRegistry = (): Registry => {
  const raw = storage.getString(STORAGE_KEYS.downloads);
  try {
    return raw ? (JSON.parse(raw) as Registry) : {};
  } catch {
    return {};
  }
};
const writeRegistry = (reg: Registry) =>
  storage.set(STORAGE_KEYS.downloads, JSON.stringify(reg));

/**
 * Caches edition page images to the device and tracks them in an MMKV registry,
 * enabling offline reading. Files live under DocumentDir/vm-editions/<key>/.
 */
export const downloadManager = {
  list(): DownloadedEdition[] {
    return Object.values(readRegistry()).sort(
      (a, b) => b.downloadedAt - a.downloadedAt,
    );
  },

  get(date: string, language: LanguageName): DownloadedEdition | undefined {
    return readRegistry()[keyOf(date, language)];
  },

  isDownloaded(date: string, language: LanguageName): boolean {
    return !!readRegistry()[keyOf(date, language)];
  },

  /** Download all pages, reporting progress in [0,1]. Cleans up on failure. */
  async download(
    edition: EditionDetail,
    onProgress?: (fraction: number) => void,
  ): Promise<DownloadedEdition> {
    const dir = dirOf(edition.date, edition.language);
    const total = edition.pages.length;
    const pages = [];

    try {
      for (let i = 0; i < total; i++) {
        const page = edition.pages[i];
        const path = `${dir}/page_${page.page_number}.jpg`;
        const res = await ReactNativeBlobUtil.config({
          path,
          fileCache: true,
        }).fetch('GET', page.page_image_url);
        pages.push({
          page_number: page.page_number,
          localPath: `file://${res.path()}`,
        });
        onProgress?.((i + 1) / total);
      }
    } catch (err) {
      // Roll back a partial download so we never register a broken edition.
      try {
        if (await fs.exists(dir)) await fs.unlink(dir);
      } catch {
        /* ignore cleanup failure */
      }
      throw err;
    }

    const meta: DownloadedEdition = {
      date: edition.date,
      language: edition.language,
      name: edition.name,
      totalPages: total,
      pages,
      downloadedAt: Date.now(),
    };
    const reg = readRegistry();
    reg[keyOf(edition.date, edition.language)] = meta;
    writeRegistry(reg);
    return meta;
  },

  async remove(date: string, language: LanguageName): Promise<void> {
    const dir = dirOf(date, language);
    try {
      if (await fs.exists(dir)) await fs.unlink(dir);
    } catch {
      /* ignore */
    }
    const reg = readRegistry();
    delete reg[keyOf(date, language)];
    writeRegistry(reg);
  },
};
