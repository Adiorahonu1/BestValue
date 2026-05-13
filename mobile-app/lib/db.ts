import { init } from "@instantdb/react-native";
import schema from "../instant.schema";

const APP_ID =
  process.env.EXPO_PUBLIC_INSTANT_APP_ID ??
  "c0c81808-f715-4808-94de-60465575040e";

export const db = init({ appId: APP_ID, schema });
