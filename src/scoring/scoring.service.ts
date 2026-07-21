import { Injectable } from "@nestjs/common";

// Transparent, explainable scoring — not a black-box ML model.
// Swap in a trained model later once you have real transaction history.
@Injectable()
export class ScoringService {
  computeAiScore(property: any, city: any, localityMedianPrice?: number | null): number {
    const pricePerSqft = property.price / property.areaSqft;
    const medianPerSqft = localityMedianPrice || pricePerSqft;

    const valueScore = this.clamp(50 - ((pricePerSqft - medianPerSqft) / medianPerSqft) * 100, 0, 50);
    const growthScore = this.clamp((city?.growthRate || 5) * 1.2, 0, 25);
    const trustScore = (property.reraNumber ? 10 : 0) + (property.status === "VERIFIED" ? 10 : 0);

    return this.clamp(Math.round(valueScore + growthScore + trustScore), 1, 100);
  }

  computeRentalYield(monthlyRentEstimate: number, price: number): number | null {
    if (!price) return null;
    return Number(((monthlyRentEstimate * 12) / price * 100).toFixed(2));
  }

  computePriceForecast(currentPrice: number, annualGrowthRatePercent = 5) {
    const rate = annualGrowthRatePercent / 100;
    return {
      year1: Math.round(currentPrice * (1 + rate)),
      year2: Math.round(currentPrice * Math.pow(1 + rate, 2)),
      year3: Math.round(currentPrice * Math.pow(1 + rate, 3)),
      assumedAnnualGrowthPercent: annualGrowthRatePercent,
      generatedAt: new Date().toISOString(),
    };
  }

  private clamp(n: number, min: number, max: number) {
    return Math.min(Math.max(n, min), max);
  }
}
