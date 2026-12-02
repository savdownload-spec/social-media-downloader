import { Metadata } from 'next';
import { getAllToolHealth, getToolSuccessRate, getCommonErrors, getHealthStatsByCategory } from '@/lib/healthTracking';
import { getCatalogTool } from '@/config/catalog';
import { prisma } from '@/lib/prisma';
import { HealthDashboard } from '@/components/admin/HealthDashboard';

export const metadata: Metadata = {
  title: 'Tool Health Monitor | Admin',
  robots: 'noindex',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ToolHealthPage() {
  try {
    // Fetch health data
    const healthData = await getAllToolHealth();
    const categoryStats = await getHealthStatsByCategory();
    
    // Enrich with success rates and tool metadata
    const enrichedHealthData = await Promise.all(
      healthData.map(async (health) => {
        const [successRate24h, commonErrors, toolConfig] = await Promise.all([
          getToolSuccessRate(health.slug, 24),
          getCommonErrors(health.slug, 24, 3),
          prisma.toolConfig.findUnique({
            where: { slug: health.slug },
            select: { name: true, category: true, status: true },
          }),
        ]);
        
        const catalogTool = getCatalogTool(health.slug);
        
        return {
          ...health,
          successRate24h,
          commonErrors,
          tool: catalogTool,
          config: toolConfig,
        };
      })
    );

    // Get all tool configs to show tools with no health data
    const allConfigs = await prisma.toolConfig.findMany({
      orderBy: { slug: 'asc' },
    });

    // Find tools that don't have health data yet
    const untestedTools = allConfigs.filter(
      (config) => !healthData.some((h) => h.slug === config.slug)
    );

    return (
      <HealthDashboard
        healthData={enrichedHealthData}
        untestedTools={untestedTools}
        categoryStats={categoryStats}
      />
    );
  } catch (error) {
    // If tables don't exist yet, show setup message
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-4">Tool Health Monitor</h1>
          <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <h2 className="text-xl font-semibold mb-2 text-yellow-800 dark:text-yellow-200">Database Setup Required</h2>
            <p className="text-yellow-700 dark:text-yellow-300 mb-4">
              The health monitoring tables need to be created in the database.
            </p>
            <div className="bg-white dark:bg-gray-900 p-4 rounded border border-yellow-300 dark:border-yellow-700">
              <p className="text-sm font-mono mb-2">Run this command:</p>
              <code className="block bg-gray-100 dark:bg-gray-800 p-2 rounded text-sm">
                npx prisma db push
              </code>
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium text-yellow-800 dark:text-yellow-200">Error Details</summary>
              <pre className="mt-2 p-2 bg-white dark:bg-gray-900 rounded text-xs overflow-auto">
                {error instanceof Error ? error.message : String(error)}
              </pre>
            </details>
          </div>
        </div>
      </div>
    );
  }
}
