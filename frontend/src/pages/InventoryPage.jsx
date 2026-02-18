import { useState } from 'react';
import { AlertTriangle, Clock, Package, TrendingDown } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../services/api';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { formatCurrency, formatNumber } from '../lib/utils';

export function InventoryPage() {
  const [lowStockThreshold, setLowStockThreshold] = useState(10);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newQuantity, setNewQuantity] = useState('');

  const queryClient = useQueryClient();

  // Fetch all inventory
  const { data: inventory = [], isLoading } = useQuery({
    queryKey: ['inventory', { low_stock_threshold }],
    queryFn: () => inventoryApi.getAll({ low_stock_threshold }),
    select: (response) => response.data,
  });

  // Fetch low stock products
  const { data: lowStockProducts = [] } = useQuery({
    queryKey: ['low-stock'],
    queryFn: () => inventoryApi.getLowStock({ threshold: lowStockThreshold }),
    select: (response) => response.data,
  });

  // Fetch expiring products
  const { data: expiringProducts = [] } = useQuery({
    queryKey: ['expiring'],
    queryFn: () => inventoryApi.getExpiring(),
    select: (response) => response.data,
  });

  // Update stock mutation
  const updateStockMutation = useMutation({
    mutationFn: ({ id, data }) => inventoryApi.updateStock(id, data),
    onSuccess: () => {
      setSelectedProduct(null);
      setNewQuantity('');
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['low-stock'] });
      queryClient.invalidateQueries({ queryKey: ['expiring'] });
      alert('✅ Stock updated successfully!');
    },
    onError: (error) => {
      alert(`❌ Failed to update stock: ${error.message}`);
    },
  });

  const handleOpenStockDialog = (product) => {
    setSelectedProduct(product);
    setNewQuantity(product.quantity.toString());
  };

  const handleUpdateStock = () => {
    if (!selectedProduct || !newQuantity) {
      alert('Please fill in all fields');
      return;
    }

    const quantity = parseInt(newQuantity);
    if (isNaN(quantity) || quantity < 0) {
      alert('Please enter a valid quantity');
      return;
    }

    if (window.confirm(`Update ${selectedProduct.name} quantity from ${selectedProduct.quantity} to ${quantity}?`)) {
      updateStockMutation.mutate({
        id: selectedProduct.id,
        data: { quantity },
      });
    }
  };

  const lowStockCount = lowStockProducts.length;
  const expiringCount = expiringProducts.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Inventory Management</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Package className="h-4 w-4" />
              Total Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(inventory.length)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 text-danger">
              <TrendingDown className="h-4 w-4" />
              Low Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-danger">{lowStockCount}</div>
            <p className="text-xs text-danger-foreground">
              Threshold: {lowStockThreshold}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2 text-warning">
              <Clock className="h-4 w-4" />
              Expiring
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{expiringCount}</div>
            <p className="text-xs text-warning-foreground">Products</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-muted-foreground">Loading inventory...</div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventory.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{product.quantity}</span>
                      </div>
                    </TableCell>
                    <TableCell>{product.unit}</TableCell>
                    <TableCell>{formatCurrency(product.price * product.quantity)}</TableCell>
                    <TableCell>
                      {product.low_stock ? (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-danger text-danger-foreground flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-success text-success-foreground">
                          In Stock
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          value={newQuantity}
                          onChange={(e) => setNewQuantity(e.target.value)}
                          placeholder="Qty"
                          className="w-20"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenStockDialog(product)}
                        >
                          Update
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Low Stock Warning */}
      {lowStockCount > 0 && (
        <Card className="border-danger">
          <CardHeader>
            <CardTitle className="text-danger flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Current Stock</TableHead>
                  <TableHead>Unit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="text-danger font-semibold">
                      {product.quantity} {product.unit}
                    </TableCell>
                    <TableCell>{product.unit}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Expiring Products Warning */}
      {expiringCount > 0 && (
        <Card className="border-warning">
          <CardHeader>
            <CardTitle className="text-warning flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Days Left</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringProducts.map((product) => {
                  const daysLeft = Math.floor(
                    (new Date(product.expiry_date) - new Date()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>
                        {new Date(product.expiry_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-warning font-semibold">
                        {daysLeft} days
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
