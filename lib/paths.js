// Powered by Mr Frank
import path from "path";
export const DATA_DIR = path.join(process.cwd(), "data");
export const ASSETS_DIR = path.join(process.cwd(), "assets");
export const TEMP_DIR = path.join(process.cwd(), "temp");
export const SESSION_DIR = path.join(process.cwd(), "session");
export const dataFile = (arg) => path.join(DATA_DIR, arg);
