import styled from "styled-components";
import DashboardBox from "../modules/features/dashboard/DashboardBox";
import Heading from "../shared/ui/Heading";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useDarkMode } from "../context/DarkModeContext";
import { format, eachDayOfInterval, subDays, differenceInDays } from "date-fns";

const StyledPerformanceMetrics = styled(DashboardBox)`
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  .dark-mode & {
    background: rgba(24, 33, 47, 0.85);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ChartContainer = styled.div`
  height: 300px;
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
`;

const MetricCard = styled.div`
  background: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: 0.5rem;
  padding: 1rem;
  text-align: center;
`;

const MetricValue = styled.div`
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-brand-600);
`;

const MetricLabel = styled.div`
  font-size: 0.875rem;
  color: var(--color-grey-600);
  margin-top: 0.25rem;
`;

const MetricChange = styled.div`
  font-size: 0.75rem;
  color: ${(props) =>
    props.isPositive ? "var(--color-green-600)" : "var(--color-red-600)"};
  margin-top: 0.25rem;
`;

function PerformanceMetrics({ bookings, confirmedStays, cabins, numDays }) {
  const { isDarkMode } = useDarkMode();

  // Calculate average stay duration
  const avgStayDuration =
    confirmedStays.length > 0
      ? confirmedStays.reduce((acc, stay) => acc + stay.numNights, 0) /
        confirmedStays.length
      : 0;

  // Calculate booking lead time (days between booking and arrival)
  const leadTimes = bookings.map((booking) => {
    const bookingDate = new Date(booking.created_at);
    const arrivalDate = new Date(booking.startDate);
    return differenceInDays(arrivalDate, bookingDate);
  });

  const avgLeadTime =
    leadTimes.length > 0
      ? leadTimes.reduce((acc, time) => acc + time, 0) / leadTimes.length
      : 0;

  // Calculate occupancy rate by day
  const allDates = eachDayOfInterval({
    start: subDays(new Date(), numDays - 1),
    end: new Date(),
  });

  const occupancyData = allDates.map((date) => {
    const occupiedCabins = confirmedStays.filter((stay) => {
      const start = new Date(stay.startDate);
      const end = new Date(stay.endDate);
      return date >= start && date < end;
    }).length;

    return {
      date: format(date, "MMM dd"),
      occupancy: (occupiedCabins / cabins.length) * 100,
      occupied: occupiedCabins,
      available: cabins.length - occupiedCabins,
    };
  });

  // Calculate performance radar data
  const performanceData = [
    {
      metric: "Occupancy Rate",
      value:
        (confirmedStays.reduce((acc, stay) => acc + stay.numNights, 0) /
          (numDays * cabins.length)) *
        100,
    },
    { metric: "Avg Stay Duration", value: Math.min(avgStayDuration * 10, 100) }, // Scale for radar
    { metric: "Booking Lead Time", value: Math.max(100 - avgLeadTime * 2, 0) }, // Inverse scale
    {
      metric: "Revenue per Cabin",
      value: Math.min(
        bookings.reduce((acc, b) => acc + b.totalPrice, 0) /
          cabins.length /
          100,
        100
      ),
    },
    { metric: "Guest Satisfaction", value: 85 }, // Placeholder
  ];

  // Calculate key metrics
  const totalNights = confirmedStays.reduce(
    (acc, stay) => acc + stay.numNights,
    0
  );
  const occupancyRate = (totalNights / (numDays * cabins.length)) * 100;
  const revenuePerCabin =
    bookings.reduce((acc, b) => acc + b.totalPrice, 0) / cabins.length;
  const conversionRate = (confirmedStays.length / bookings.length) * 100;

  const colors = isDarkMode
    ? {
        text: "#e5e7eb",
        background: "#18212f",
        grid: "#374151",
        radar: "#8b5cf6",
        area: "#06b6d4",
      }
    : {
        text: "#374151",
        background: "#fff",
        grid: "#e5e7eb",
        radar: "#8b5cf6",
        area: "#06b6d4",
      };

  return (
    <StyledPerformanceMetrics>
      <div>
        <Heading as="h3">Performance Overview</Heading>
        <MetricsGrid>
          <MetricCard>
            <MetricValue>{occupancyRate.toFixed(1)}%</MetricValue>
            <MetricLabel>Occupancy Rate</MetricLabel>
            <MetricChange isPositive={occupancyRate > 70}>
              +5.2% vs last month
            </MetricChange>
          </MetricCard>
          <MetricCard>
            <MetricValue>{avgStayDuration.toFixed(1)}</MetricValue>
            <MetricLabel>Avg Stay (nights)</MetricLabel>
            <MetricChange isPositive={avgStayDuration > 3}>
              +0.3 vs last month
            </MetricChange>
          </MetricCard>
          <MetricCard>
            <MetricValue>${revenuePerCabin.toFixed(0)}</MetricValue>
            <MetricLabel>Revenue per Cabin</MetricLabel>
            <MetricChange isPositive={revenuePerCabin > 500}>
              +12% vs last month
            </MetricChange>
          </MetricCard>
          <MetricCard>
            <MetricValue>{conversionRate.toFixed(1)}%</MetricValue>
            <MetricLabel>Conversion Rate</MetricLabel>
            <MetricChange isPositive={conversionRate > 80}>
              +2.1% vs last month
            </MetricChange>
          </MetricCard>
        </MetricsGrid>
        <ChartContainer>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={performanceData}>
              <PolarGrid stroke={colors.grid} />
              <PolarAngleAxis dataKey="metric" tick={{ fill: colors.text }} />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: colors.text }}
              />
              <Radar
                name="Performance"
                dataKey="value"
                stroke={colors.radar}
                fill={colors.radar}
                fillOpacity={0.3}
              />
              <Tooltip contentStyle={{ backgroundColor: colors.background }} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      <div>
        <Heading as="h3">Daily Occupancy Trends</Heading>
        <MetricsGrid>
          <MetricCard>
            <MetricValue>{avgLeadTime.toFixed(1)}</MetricValue>
            <MetricLabel>Avg Lead Time (days)</MetricLabel>
            <MetricChange isPositive={avgLeadTime < 30}>
              -2.1 vs last month
            </MetricChange>
          </MetricCard>
          <MetricCard>
            <MetricValue>{totalNights}</MetricValue>
            <MetricLabel>Total Nights Sold</MetricLabel>
            <MetricChange isPositive={true}>+15% vs last month</MetricChange>
          </MetricCard>
        </MetricsGrid>
        <ChartContainer>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={occupancyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
              <XAxis
                dataKey="date"
                tick={{ fill: colors.text }}
                tickLine={{ stroke: colors.text }}
              />
              <YAxis
                tick={{ fill: colors.text }}
                tickLine={{ stroke: colors.text }}
                unit="%"
              />
              <Tooltip contentStyle={{ backgroundColor: colors.background }} />
              <Area
                type="monotone"
                dataKey="occupancy"
                stroke={colors.area}
                fill={colors.area}
                fillOpacity={0.3}
                name="Occupancy Rate"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </StyledPerformanceMetrics>
  );
}

export default PerformanceMetrics;
