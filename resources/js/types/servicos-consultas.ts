export type LookupRow = {
    id: number;
    type: string;
    input_summary: string;
    response: Record<string, unknown>;
    created_at: string;
};

export type PaginatorPayload = {
    data: LookupRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
};

export type ViaCepPayload = Record<string, string>;

export type WeatherPayload = {
    location_name: string;
    country: string;
    region: string;
    latitude: number;
    longitude: number;
    observation_time: string;
    temperature: number;
    weather_description: string;
    /** URLs de ícone devolvidas pela API (pode faltar em dados antigos). */
    weather_icons?: string[] | string;
    wind_speed: number;
    wind_direction: string;
    pressure: number;
    humidity_percent: number;
    feels_like: number;
};
