import { Forecast } from '../../domain/models/forecast.model';
import { OpenWeatherForecastResponse, OpenWeatherForecastItem } from '../api/api-types';

interface DayGroup {
  date: string;
  entries: OpenWeatherForecastItem[];
}

export class ForecastMapper {
  static toDomain(response: OpenWeatherForecastResponse): Forecast[] {
    // 40 three-hour slots can touch six calendar dates at the edges; the
    // product is a five day outlook, so the trailing partial day is dropped.
    const groups = ForecastMapper.groupByDay(response.list).slice(0, 5);

    return groups.map((group) => ForecastMapper.mapDayGroup(group));
  }

  private static groupByDay(items: OpenWeatherForecastItem[]): DayGroup[] {
    const dayMap = new Map<string, OpenWeatherForecastItem[]>();

    for (const item of items) {
      const date = item.dt_txt.split(' ')[0];
      if (!dayMap.has(date)) {
        dayMap.set(date, []);
      }
      dayMap.get(date)!.push(item);
    }

    const groups: DayGroup[] = [];
    dayMap.forEach((entries, date) => {
      groups.push({ date, entries });
    });

    return groups;
  }

  private static mapDayGroup(group: DayGroup): Forecast {
    const temps = group.entries.map((e) => e.main.temp);
    const highTemp = Math.round(Math.max(...temps));
    const lowTemp = Math.round(Math.min(...temps));

    const predominant = ForecastMapper.getPredominantCondition(group.entries);
    const dayName = ForecastMapper.getDayName(group.date);

    return {
      date: group.date,
      dayName,
      highTemp,
      lowTemp,
      conditionCode: predominant.id,
      description: predominant.description,
      icon: predominant.icon,
      precipitationChancePct: ForecastMapper.getPeakPrecipitationChance(group.entries),
    };
  }

  /** Highest probability of precipitation of the day, as a percentage. */
  private static getPeakPrecipitationChance(entries: OpenWeatherForecastItem[]): number {
    const peak = Math.max(...entries.map((entry) => entry.pop ?? 0));

    return Math.round(peak * 100);
  }

  private static getPredominantCondition(entries: OpenWeatherForecastItem[]): {
    id: number;
    description: string;
    icon: string;
  } {
    const conditionCount = new Map<number, { count: number; description: string; icon: string }>();

    for (const entry of entries) {
      const weather = entry.weather[0];
      if (!weather) continue;

      const id = weather.id;
      const existing = conditionCount.get(id);

      if (existing) {
        existing.count++;
      } else {
        conditionCount.set(id, { count: 1, description: weather.description, icon: weather.icon });
      }
    }

    let maxCount = 0;
    let predominant = { id: 0, description: '', icon: '' };

    conditionCount.forEach((value, id) => {
      if (value.count > maxCount) {
        maxCount = value.count;
        predominant = { id, description: value.description, icon: value.icon };
      }
    });

    return predominant;
  }

  private static getDayName(dateStr: string): string {
    const date = new Date(dateStr + 'T12:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }
}
