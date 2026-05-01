import { TopTool } from '@/api';
import { PureComponent } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Skeleton } from '../ui/skeleton';

interface LeastUsedToolsChartProps {
    data: TopTool[]
    loading: boolean
}

export default class LeastUsedToolsChart extends PureComponent<LeastUsedToolsChartProps> {
    render() {
        const { data, loading } = this.props;

        return (
            <div className='mb-10'>
                <h2 className='text-center text-xl'>Minst använda verktyg</h2>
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
                                    title='Minst utlånade/returnerade verktyg'
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar
                                        name="Antal lånade/returnerade"
                                        dataKey="quantity"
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