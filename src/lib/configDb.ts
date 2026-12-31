import fs from 'fs';
import path from 'path';
import { FestConfig } from './types';
import { getSupabaseAdmin } from './supabaseAdmin';
import { getDefaultFestConfig } from './festConfigShared';

const DATA_DIR = path.join(process.cwd(), 'data');
const CONFIG_FILE = path.join(DATA_DIR, 'fest_config.json');

const globalForConfig = globalThis as unknown as {
  __aarohanFestConfig?: FestConfig | null;
};

function normalizeConfig(raw: Partial<FestConfig> | null | undefined): FestConfig {
  const defaults = getDefaultFestConfig();
  return {
    facultyCoordinator: {
      name: raw?.facultyCoordinator?.name || defaults.facultyCoordinator.name,
      phone: raw?.facultyCoordinator?.phone || defaults.facultyCoordinator.phone,
      role: raw?.facultyCoordinator?.role || defaults.facultyCoordinator.role,
    },
    eventOverrides:
      raw?.eventOverrides && typeof raw.eventOverrides === 'object'
        ? raw.eventOverrides
        : {},
    updatedAt: raw?.updatedAt || new Date().toISOString(),
  };
}

function loadConfigFromFile(): FestConfig {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return normalizeConfig(JSON.parse(raw));
    }
  } catch (err) {
    console.warn('Could not read fest_config.json, using defaults:', err);
  }
  return getDefaultFestConfig();
}

function saveConfigToFile(config: FestConfig): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not save fest_config.json:', err);
  }
}

export async function getFestConfig(): Promise<FestConfig> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('fest_config')
      .select('config, updated_at')
      .eq('id', 'default')
      .maybeSingle();

    if (error) {
      console.error('Supabase getFestConfig error:', error);
      return globalForConfig.__aarohanFestConfig || loadConfigFromFile();
    }

    if (data && data.config) {
      const merged = normalizeConfig({
        ...(data.config as Partial<FestConfig>),
        updatedAt: data.updated_at || (data.config as Partial<FestConfig>)?.updatedAt,
      });
      globalForConfig.__aarohanFestConfig = merged;
      return merged;
    }

    return getDefaultFestConfig();
  }

  if (!globalForConfig.__aarohanFestConfig) {
    globalForConfig.__aarohanFestConfig = loadConfigFromFile();
  }
  return globalForConfig.__aarohanFestConfig;
}

export async function saveFestConfig(
  updater: (current: FestConfig) => FestConfig
): Promise<FestConfig> {
  const current = await getFestConfig();
  const next = normalizeConfig({
    ...updater(current),
    updatedAt: new Date().toISOString(),
  });

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('fest_config')
      .upsert(
        {
          id: 'default',
          config: next,
          updated_at: next.updatedAt,
        },
        { onConflict: 'id' }
      )
      .select('config, updated_at')
      .single();

    if (error) {
      console.error('Supabase saveFestConfig error:', error);
      throw new Error('Failed to save fest configuration to database');
    }

    const saved = normalizeConfig({
      ...(data.config as Partial<FestConfig>),
      updatedAt: data.updated_at,
    });
    globalForConfig.__aarohanFestConfig = saved;
    return saved;
  }

  globalForConfig.__aarohanFestConfig = next;
  saveConfigToFile(next);
  return next;
}
