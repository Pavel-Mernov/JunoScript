# juno-charts

`juno-charts` exports Recharts v3 components and types. The example uses `juno-react`, `juno-mui`, and `juno-query`.

## Адаптивный график выручки

```tsx
import { defineComponent, InitHooks } from 'juno-react'
import { Alert, Box, Button, Card, CardContent, Skeleton, Typography } from 'juno-mui'
import { QueryClient, QueryClientProvider, QueryHook } from 'juno-query'
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'juno-charts'

type RevenuePoint = { month: string; revenue: number }

const client = new QueryClient()
const hooks = {
  revenue: QueryHook({
    queryKey: ['revenue', 'monthly'],
    queryFn: async ({ signal }): Promise<RevenuePoint[]> => {
      const response = await fetch('/api/revenue/monthly', { signal })
      if (!response.ok) throw new Error('Не удалось загрузить выручку')
      return response.json()
    }
  })
}

const RevenueChart = defineComponent(function RevenueChart(
  _props: object,
  { revenue } = InitHooks(hooks)
) {
  const points = revenue.data ?? []

  return <Card variant="outlined" sx={{ minWidth: 0 }}>
    <CardContent>
      <Typography component="h2" variant="h6" gutterBottom>Выручка по месяцам</Typography>
      <Box sx={{ width: '100%', minWidth: 0, height: { xs: 240, sm: 320 } }}>
        {revenue.isPending ? (
          <Skeleton role="status" aria-label="Загрузка графика"
            variant="rounded" width="100%" height="100%" />
        ) : revenue.isError && !revenue.data ? (
          <Alert severity="error" action={
            <Button color="inherit" disabled={revenue.isFetching}
              onClick={() => { void revenue.refetch() }}>
              Повторить
            </Button>
          }>
            {revenue.error.message}
          </Alert>
        ) : points.length === 0 ? (
          <Typography color="text.secondary">Нет данных за этот период</Typography>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} accessibilityLayer>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" name="Выручка" stroke="#1565c0" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Box>
      {revenue.isError && revenue.data && (
        <Alert severity="warning" sx={{ mt: 2 }}>Не удалось обновить данные. Показана последняя версия.</Alert>
      )}
    </CardContent>
  </Card>
})

export const App = () => <QueryClientProvider client={client}>
  <RevenueChart />
</QueryClientProvider>
```

`GET /api/revenue/monthly` должен возвращать массив вида `[{ "month": "Январь", "revenue": 120000 }]`. График подстраивается под ширину карточки, а MUI задаёт высоту контейнера для каждого размера экрана.
