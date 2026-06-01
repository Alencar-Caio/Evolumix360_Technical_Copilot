/**
 * Admin Metrics Dashboard
 * 
 * Página para monitoramento de métricas em tempo real
 * - Erros capturados por Sentry
 * - Performance metrics
 * - Alertas
 * - Estatísticas de uso
 */

import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, TrendingUp, Users, Zap } from 'lucide-react';

interface MetricData {
  timestamp: string;
  errorRate: number;
  latency: number;
  throughput: number;
  activeUsers: number;
}

interface AlertData {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
}

export function AdminMetrics() {
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [loading, setLoading] = useState(true);

  // Simular dados de métricas
  useEffect(() => {
    const generateMetrics = () => {
      const data: MetricData[] = [];
      for (let i = 0; i < 24; i++) {
        const time = new Date();
        time.setHours(time.getHours() - (24 - i));
        
        data.push({
          timestamp: time.toLocaleTimeString(),
          errorRate: Math.random() * 5,
          latency: 200 + Math.random() * 300,
          throughput: 100 + Math.random() * 200,
          activeUsers: 50 + Math.random() * 100,
        });
      }
      return data;
    };

    setMetrics(generateMetrics());
    setAlerts([
      {
        id: '1',
        severity: 'high',
        message: 'Error rate above 3% in last 5 minutes',
        timestamp: new Date().toISOString(),
      },
      {
        id: '2',
        severity: 'medium',
        message: 'P95 latency at 450ms (threshold: 400ms)',
        timestamp: new Date().toISOString(),
      },
    ]);
    setLoading(false);

    // Atualizar a cada 30 segundos
    const interval = setInterval(() => {
      setMetrics(prev => {
        const newData = [...prev.slice(1)];
        const lastTime = new Date(prev[prev.length - 1].timestamp);
        lastTime.setMinutes(lastTime.getMinutes() + 1);
        
        newData.push({
          timestamp: lastTime.toLocaleTimeString(),
          errorRate: Math.random() * 5,
          latency: 200 + Math.random() * 300,
          throughput: 100 + Math.random() * 200,
          activeUsers: 50 + Math.random() * 100,
        });
        return newData;
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="p-8">Carregando métricas...</div>;
  }

  const latestMetric = metrics[metrics.length - 1];
  const avgErrorRate = (metrics.reduce((sum, m) => sum + m.errorRate, 0) / metrics.length).toFixed(2);
  const avgLatency = Math.round(metrics.reduce((sum, m) => sum + m.latency, 0) / metrics.length);

  return (
    <div className="space-y-8 p-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Métricas de Produção</h1>
        <p className="text-gray-600 mt-2">Monitoramento em tempo real do Evolumix 360</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Taxa de Erro</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgErrorRate}%</div>
            <p className="text-xs text-gray-500 mt-1">Média últimas 24h</p>
            <Badge className="mt-2" variant={parseFloat(avgErrorRate) > 3 ? 'destructive' : 'default'}>
              {parseFloat(avgErrorRate) > 3 ? 'Alto' : 'Normal'}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Latência P95</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgLatency}ms</div>
            <p className="text-xs text-gray-500 mt-1">Média últimas 24h</p>
            <Badge className="mt-2" variant={avgLatency > 400 ? 'destructive' : 'default'}>
              {avgLatency > 400 ? 'Lenta' : 'Rápida'}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Throughput</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(latestMetric.throughput)}</div>
            <p className="text-xs text-gray-500 mt-1">Requisições/min</p>
            <Badge className="mt-2" variant="default">Ativo</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Usuários Ativos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(latestMetric.activeUsers)}</div>
            <p className="text-xs text-gray-500 mt-1">Agora</p>
            <Badge className="mt-2" variant="default">Online</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Alertas Ativos</h2>
          {alerts.map(alert => (
            <Alert key={alert.id} variant={alert.severity === 'critical' ? 'destructive' : 'default'}>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <span>{alert.message}</span>
                  <Badge variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}>
                    {alert.severity.toUpperCase()}
                  </Badge>
                </div>
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Taxa de Erro */}
        <Card>
          <CardHeader>
            <CardTitle>Taxa de Erro (últimas 24h)</CardTitle>
            <CardDescription>Percentual de requisições com erro</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={metrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="errorRate" 
                  stroke="#ef4444" 
                  dot={false}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Latência */}
        <Card>
          <CardHeader>
            <CardTitle>Latência P95 (últimas 24h)</CardTitle>
            <CardDescription>Tempo de resposta em milissegundos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={metrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="latency" 
                  stroke="#3b82f6" 
                  dot={false}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Throughput */}
        <Card>
          <CardHeader>
            <CardTitle>Throughput (últimas 24h)</CardTitle>
            <CardDescription>Requisições por minuto</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="throughput" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Usuários Ativos */}
        <Card>
          <CardHeader>
            <CardTitle>Usuários Ativos (últimas 24h)</CardTitle>
            <CardDescription>Número de sessões ativas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={metrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="activeUsers" 
                  stroke="#8b5cf6" 
                  dot={false}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Informações de Sentry */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Integração com Sentry
          </CardTitle>
          <CardDescription>
            Para ver erros detalhados, visite seu dashboard Sentry
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm">
              <strong>DSN:</strong> {process.env.VITE_SENTRY_DSN || 'Não configurado'}
            </p>
            <p className="text-sm">
              <strong>Ambiente:</strong> {process.env.NODE_ENV || 'development'}
            </p>
            <a 
              href="https://sentry.io" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline text-sm"
            >
              Abrir Sentry Dashboard →
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Documentação */}
      <Card>
        <CardHeader>
          <CardTitle>Documentação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm">
            Para mais informações sobre monitoring e troubleshooting, consulte:
          </p>
          <ul className="text-sm space-y-1 list-disc list-inside">
            <li><a href="/docs/MONITORING_SETUP.md" className="text-blue-600 hover:underline">MONITORING_SETUP.md</a></li>
            <li><a href="/docs/TROUBLESHOOTING_ADVANCED.md" className="text-blue-600 hover:underline">TROUBLESHOOTING_ADVANCED.md</a></li>
            <li><a href="/docs/GITHUB_SECRETS.md" className="text-blue-600 hover:underline">GITHUB_SECRETS.md</a></li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
