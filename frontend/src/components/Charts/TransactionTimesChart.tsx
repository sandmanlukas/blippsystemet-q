import { TransactionsPerInterval } from '@/api';
import { PureComponent } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Skeleton } from '../ui/skeleton';

interface TransactionsTimesChartProps {
    data: TransactionsPerInterval[]
    loading: boolean
}

export default class TransactionsTimesChart extends PureComponent<TransactionsTimesChartProps> {
    render() {
        const { data, loading } = this.props;

        return (
            <div className='mb-10'>
                <h2 className='text-center text-xl'>Antal transaktioner per tidsintervall</h2>
                <div className='overflow-x-auto'>
                    <div className='w-full min-w-[700px] md:min-w-0 h-[400px]'>
                        {loading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-72 w-full" />
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    width={500}
                                    height={300}
                                    data={data}
                                    margin={{
                                        top: 5,
                                        right: 30,
                                        left: 20,
                                        bottom: 5,
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="interval" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar
                                        name="Antal transaktioner"
                                        dataKey="transactions"
                                        fill="#247BA0"
                                        activeBar={{ fill: "#FFFCFF", stroke: "#50514F" }}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>
        )
    }
}