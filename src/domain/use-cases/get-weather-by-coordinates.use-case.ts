import { IWeatherRepository } from '../repositories/weather.repository';
import { Weather } from '../models/weather.model';

export class GetWeatherByCoordinatesUseCase {
  constructor(private readonly repository: IWeatherRepository) {}

  async execute(lat: number, lon: number): Promise<Weather> {
    return this.repository.getWeatherByCoordinates(lat, lon);
  }
}
