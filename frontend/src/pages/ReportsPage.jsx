import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Calendar, TrendingUp, ShoppingCart, Package, DollarSign } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { formatCurrency, formatNumber } from '../lib/utils';

const COLORS = ['#16a34a', '#14532d', '#15803d', '#dcfce7'];

export function ReportsPage() {
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);

  // Fetch daily report
  const { data: dailyReport, isLoading } = useQuery({
    queryKey: ['daily-report', reportDate],
    queryFn: () => reportsApi.getDaily({ date: reportDate }),
    select: (response) => response.data,
  });

  const summary = dailyReport?.summary || {};
  const byCategory = dailyReport?.by_category || [];
  const topProducts = dailyReport?.top_products || [];
  const hourlySales = dailyReport?.hourly_sales || [];

  const CATEGORY_COLORS = {
    Food: '#16a34a',
    Beverages: '#15803d',
    Dairy: '#dcfce7',
    Snacks: '#14532d',
    Vegetables: '#22c55e',
    Fruits: '#16a34a',
    Meat: '#15803d',
    Other: '#dcfce7',
  };

  const categoryChartData = byCategory.map(item => ({
    name: item.category,
    value: item.sales,
    fill: CATEGORY_COLORS[item.category] || '#16a34a',
  }));

  const hourlyChartData = hourlySales.map(item => ({
    hour: `${item.hour}:00`,
    sales: item.total_sales || 0,
    orders: item.order_count || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Sales Reports</h1>
        <div className="flex items-center gap-2">
          <label htmlFor="report-date" className="text-sm font-medium">
            Report Date:
          </label>
          <Input
            id="report-date"
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            className="w-auto"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(summary.order_count || 0)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Sales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{formatCurrency(summary.total_sales || 0)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Gross Sales
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.gross_sales || 0)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Package className="h-4 w-4" />
              Discount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{formatCurrency(summary.total_discount || 0)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Hourly Sales Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-bold">Hourly Sales</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-muted-foreground">Loading data...</div>
              </div>
            ) : hourlyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={hourlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{ backgroundColor: '#f0f0f0' }}
                  />
                  <Bar dataKey="sales" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                No hourly data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sales by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-bold">Sales by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-muted-foreground">Loading data...</div>
              </div>
            ) : categoryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                No category data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Products Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Top 10 Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-muted-foreground">Loading data...</div>
            </div>
          ) : topProducts.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-3">#</th>
                  <th className="text-left py-2 px-3">Product Name</th>
                  <th className="text-right py-2 px-3">Quantity Sold</th>
                  <th className="text-right py-2 px-3">Total Sales</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={product.id} className="border-b last:border-0">
                    <td className="py-2 px-3 font-medium">
                      {index + 1}
                    </td>
                    <td className="py-2 px-3">{product.name}</td>
                    <td className="py-2 px-3 text-right">
                      {formatNumber(product.quantity_sold)}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-primary">
                      {formatCurrency(product.total_sales)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              No products data available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
