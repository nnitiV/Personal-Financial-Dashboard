import { Bar } from "react-chartjs-2"
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

type ChartProps = {
    chartData: {
        labels: string[];
        datasets: {
            label: string;
            data: any[];
            backgroundColor: string;
            borderRadius: number;
        }[];
    }
}
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);
const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'top' as const,
        },
        title: {
            display: true,
            text: 'Income/Expense Yearly',
        },
    },
};

export default function Chart({
    chartData
}: ChartProps) {
    return (
        <div className="col-12 col-lg-6">
            <div className="d-flex flex-column justify-content-between border rounded shadow-sm p-3 h-100" style={{ maxHeight: "calc(100vh - 360px)" }}>
                <h2>Balance</h2>
                <div className="position-relative h-100"
                    style={{ maxHeight: "100%" }} >
                    <Bar options={options} data={chartData} />
                </div>
            </div>
        </div>
    )
}