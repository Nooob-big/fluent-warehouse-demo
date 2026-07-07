import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRightLeft,
  ArrowUpFromLine,
  BarChart3,
  Boxes,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Command,
  Download,
  FileText,
  Filter,
  Gauge,
  Layers3,
  LayoutDashboard,
  Menu,
  PackageCheck,
  PackageSearch,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  Warehouse,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type ModuleKey =
  | "overview"
  | "inbound"
  | "outbound"
  | "transfer"
  | "stocktake"
  | "purchase"
  | "sales"
  | "report";

type InventoryItem = {
  sku: string;
  name: string;
  warehouse: string;
  location: string;
  category: string;
  stock: number;
  reserved: number;
  min: number;
  todayIn: number;
  todayOut: number;
  turnover: number;
  status: "正常" | "偏低" | "冻结" | "待复核";
};

type ModuleItem = {
  key: ModuleKey;
  label: string;
  icon: typeof LayoutDashboard;
  description: string;
  count: string;
};

const modules: ModuleItem[] = [
  {
    key: "overview",
    label: "经营总览",
    icon: LayoutDashboard,
    description: "多仓库存、作业效率、预警和周转表现。",
    count: "实时",
  },
  {
    key: "inbound",
    label: "入库管理",
    icon: ArrowDownToLine,
    description: "采购到货、质检上架、批次追踪。",
    count: "28单",
  },
  {
    key: "outbound",
    label: "出库管理",
    icon: ArrowUpFromLine,
    description: "销售拣货、复核称重、物流交接。",
    count: "41单",
  },
  {
    key: "transfer",
    label: "调拨管理",
    icon: ArrowRightLeft,
    description: "仓间移库、库位转移、在途监控。",
    count: "9单",
  },
  {
    key: "stocktake",
    label: "盘点管理",
    icon: ClipboardCheck,
    description: "周期盘点、差异处理、盈亏复核。",
    count: "6组",
  },
  {
    key: "purchase",
    label: "采购协同",
    icon: ShoppingCart,
    description: "采购计划、供应商到货、欠料预警。",
    count: "12项",
  },
  {
    key: "sales",
    label: "销售履约",
    icon: Truck,
    description: "订单占用、波次出库、签收回传。",
    count: "73单",
  },
  {
    key: "report",
    label: "报表中心",
    icon: BarChart3,
    description: "库存台账、收发存、周转和成本分析。",
    count: "16张",
  },
];

const warehouses = [
  { id: "all", name: "全部仓库" },
  { id: "华东一号仓", name: "华东一号仓" },
  { id: "华南智能仓", name: "华南智能仓" },
  { id: "西南备件仓", name: "西南备件仓" },
];

const initialInventory: InventoryItem[] = [
  {
    sku: "GT-WMS-1024",
    name: "工业级扫码枪",
    warehouse: "华东一号仓",
    location: "A-03-12",
    category: "设备",
    stock: 186,
    reserved: 32,
    min: 80,
    todayIn: 24,
    todayOut: 18,
    turnover: 92,
    status: "正常",
  },
  {
    sku: "GT-WMS-2088",
    name: "蓝牙温湿度标签",
    warehouse: "华东一号仓",
    location: "C-11-05",
    category: "耗材",
    stock: 58,
    reserved: 21,
    min: 90,
    todayIn: 0,
    todayOut: 17,
    turnover: 74,
    status: "偏低",
  },
  {
    sku: "GT-WMS-3310",
    name: "标准周转箱 48L",
    warehouse: "华南智能仓",
    location: "B-08-21",
    category: "容器",
    stock: 924,
    reserved: 140,
    min: 400,
    todayIn: 180,
    todayOut: 96,
    turnover: 88,
    status: "正常",
  },
  {
    sku: "GT-WMS-4572",
    name: "高位货架安全扣",
    warehouse: "西南备件仓",
    location: "D-02-09",
    category: "备件",
    stock: 24,
    reserved: 8,
    min: 50,
    todayIn: 10,
    todayOut: 5,
    turnover: 63,
    status: "待复核",
  },
  {
    sku: "GT-WMS-5901",
    name: "RFID 托盘标签",
    warehouse: "华南智能仓",
    location: "F-06-18",
    category: "耗材",
    stock: 1280,
    reserved: 260,
    min: 600,
    todayIn: 300,
    todayOut: 224,
    turnover: 95,
    status: "正常",
  },
  {
    sku: "GT-WMS-7614",
    name: "冷链记录仪",
    warehouse: "西南备件仓",
    location: "K-01-04",
    category: "设备",
    stock: 0,
    reserved: 0,
    min: 35,
    todayIn: 0,
    todayOut: 0,
    turnover: 31,
    status: "冻结",
  },
];

const operations = [
  {
    title: "采购到货质检",
    code: "IN-20260707-018",
    progress: 86,
    owner: "收货组",
    time: "11:25",
  },
  {
    title: "销售波次拣货",
    code: "OUT-20260707-044",
    progress: 64,
    owner: "拣选组",
    time: "11:40",
  },
  {
    title: "华东调拨华南",
    code: "TR-20260707-009",
    progress: 42,
    owner: "运输组",
    time: "13:10",
  },
];

const moduleDetails: Record<ModuleKey, string[]> = {
  overview: ["库存准确率 99.1%", "低库存预警 3项", "今日收发存已同步"],
  inbound: ["ASN 预约到货", "质检合格自动上架", "批次和序列号追踪"],
  outbound: ["订单占用库存", "波次拣货路径优化", "复核后推送物流"],
  transfer: ["仓间调拨审批", "在途库存可视化", "库位转移留痕"],
  stocktake: ["循环盘点任务", "扫码录入差异", "盈亏单据复核"],
  purchase: ["安全库存补货", "供应商交期看板", "欠料清单联动"],
  sales: ["销售订单锁库", "发货优先级排序", "签收回传闭环"],
  report: ["收发存日报", "库存周转分析", "呆滞物料预警"],
};

function statusBadge(status: InventoryItem["status"]) {
  if (status === "正常") {
    return "success";
  }
  if (status === "偏低" || status === "待复核") {
    return "warning";
  }
  return "destructive";
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-CN").format(value);
}

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleKey>("overview");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [compact, setCompact] = useState(false);
  const [inventory, setInventory] = useState(initialInventory);
  const [selectedSku, setSelectedSku] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState("今日作业流已同步");
  const activeModuleItem = modules.find((item) => item.key === activeModule)!;

  const filteredInventory = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("zh-CN");
    return inventory.filter((item) => {
      const matchesWarehouse =
        warehouseFilter === "all" || item.warehouse === warehouseFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [item.sku, item.name, item.location, item.category]
          .join(" ")
          .toLocaleLowerCase("zh-CN")
          .includes(normalizedQuery);

      return matchesWarehouse && matchesQuery;
    });
  }, [inventory, query, warehouseFilter]);

  const selectedItem =
    inventory.find((item) => item.sku === selectedSku) ?? filteredInventory[0];

  const totals = useMemo(() => {
    const visible = filteredInventory;
    const stock = visible.reduce((sum, item) => sum + item.stock, 0);
    const reserved = visible.reduce((sum, item) => sum + item.reserved, 0);
    const lowCount = visible.filter((item) => item.stock < item.min).length;
    const averageTurnover =
      visible.length === 0
        ? 0
        : Math.round(
            visible.reduce((sum, item) => sum + item.turnover, 0) /
              visible.length
          );

    return {
      stock,
      reserved,
      lowCount,
      averageTurnover,
      visibleCount: visible.length,
    };
  }, [filteredInventory]);

  const adjustStock = (sku: string, delta: number) => {
    setInventory((items) =>
      items.map((item) => {
        if (item.sku !== sku) {
          return item;
        }
        const nextStock = Math.max(0, item.stock + delta);
        const nextStatus =
          nextStock === 0 ? "冻结" : nextStock < item.min ? "偏低" : "正常";

        return {
          ...item,
          stock: nextStock,
          todayIn: delta > 0 ? item.todayIn + delta : item.todayIn,
          todayOut: delta < 0 ? item.todayOut + Math.abs(delta) : item.todayOut,
          status: nextStatus,
        };
      })
    );
    setLastAction(
      `${sku} 已${delta > 0 ? "完成入库" : "完成出库"} ${Math.abs(delta)} 件`
    );
  };

  return (
    <div className="fluent-shell">
      <div className="flex min-h-screen">
        <aside className="sidebar-frost fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col p-4 lg:flex">
          <div className="flex h-14 items-center gap-3 px-2">
            <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-lg shadow-blue-500/25">
              <Warehouse className="size-5" />
            </div>
            <div>
              <div className="text-base font-semibold">Fluent 仓储中枢</div>
              <div className="text-xs text-muted-foreground">WMS 控制台演示</div>
            </div>
          </div>

          <nav className="mt-6 flex flex-1 flex-col gap-1">
            {modules.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveModule(item.key)}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm transition-[background-color,box-shadow,color,transform] duration-200",
                    active
                      ? "bg-white/76 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_24px_rgba(0,103,192,0.12)]"
                      : "text-slate-600 hover:bg-white/48 hover:text-slate-900"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span className="text-xs text-muted-foreground">{item.count}</span>
                </button>
              );
            })}
          </nav>

          <div className="rounded-lg border border-white/65 bg-white/48 p-3 shadow-sm backdrop-blur-xl">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4 text-blue-600" />
              云端状态
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              数据同步、移动扫码和权限审计均处于正常状态。
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 lg:pl-[264px]">
          <header className="sticky top-0 z-20 border-b border-white/70 bg-white/58 px-4 py-3 backdrop-blur-2xl md:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Button className="lg:hidden" variant="glass" size="icon">
                  <Menu className="size-4" />
                </Button>
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Cloud className="size-3.5 text-blue-600" />
                    仓储云服务 · 实时演示
                  </div>
                  <h1 className="mt-1 text-xl font-semibold tracking-normal md:text-2xl">
                    {activeModuleItem.label}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="glass" size="sm">
                  <Download className="size-4" />
                  导出
                </Button>
                <Button size="sm">
                  <Plus className="size-4" />
                  新建单据
                </Button>
              </div>
            </div>
          </header>

          <section className="px-4 py-5 md:px-7 md:py-7">
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
              <div className="space-y-5">
                <div className="acrylic rounded-xl p-4 md:p-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                    <div className="max-w-3xl">
                      <Badge variant="info" className="mb-3">
                        <Sparkles className="size-3" />
                        Fluent 2 Web 控制台
                      </Badge>
                      <h2 className="break-all text-2xl font-semibold leading-tight tracking-normal md:text-4xl">
                        用系统级的轻盈感管理多仓、库存与出入库作业
                      </h2>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
                        参考成熟仓储管理系统的业务结构，覆盖多仓协同、采购销售、移动扫码、库存预警、盘点调拨和经营报表。
                      </p>
                    </div>

                    <div className="flex min-w-[220px] flex-col gap-3 rounded-lg border border-white/70 bg-white/46 p-3 shadow-sm backdrop-blur-xl">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium">紧凑密度</span>
                        <Switch checked={compact} onCheckedChange={setCompact} />
                      </div>
                      <div className="text-xs text-muted-foreground">{lastAction}</div>
                    </div>
                  </div>

                  <Tabs
                    value={activeModule}
                    onValueChange={(value) => setActiveModule(value as ModuleKey)}
                    className="no-scrollbar mt-5 overflow-x-auto pb-1"
                  >
                    <TabsList className="min-w-max">
                      {modules.map((item) => (
                        <TabsTrigger key={item.key} value={item.key}>
                          {item.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>

                  <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        label: "可用库存",
                        value: formatNumber(totals.stock - totals.reserved),
                        icon: Boxes,
                        trend: "扣除锁定库存",
                      },
                      {
                        label: "锁定库存",
                        value: formatNumber(totals.reserved),
                        icon: PackageCheck,
                        trend: "销售订单占用",
                      },
                      {
                        label: "低库存",
                        value: `${totals.lowCount} 项`,
                        icon: Gauge,
                        trend: "低于安全库存",
                      },
                      {
                        label: "周转指数",
                        value: `${totals.averageTurnover}%`,
                        icon: Activity,
                        trend: "按筛选结果计算",
                      },
                    ].map((metric) => {
                      const Icon = metric.icon;
                      return (
                        <Card key={metric.label}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <div className="text-xs text-muted-foreground">
                                  {metric.label}
                                </div>
                                <div className="mt-2 text-2xl font-semibold">
                                  {metric.value}
                                </div>
                              </div>
                              <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                <Icon className="size-5" />
                              </div>
                            </div>
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-100">
                              <div className="metric-spark h-full w-2/3 rounded-full" />
                            </div>
                            <div className="mt-2 text-xs text-muted-foreground">
                              {metric.trend}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                  <Card className="overflow-hidden">
                    <CardHeader className="gap-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <CardTitle>库存台账</CardTitle>
                          <CardDescription>
                            共 {totals.visibleCount} 条物料，支持仓库筛选和 SKU 查询。
                          </CardDescription>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <div className="relative min-w-[220px]">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              value={query}
                              onChange={(event) => setQuery(event.target.value)}
                              className="pl-9"
                              placeholder="搜索 SKU、名称、库位"
                            />
                          </div>
                          <div className="relative min-w-[168px]">
                            <Filter className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <select
                              value={warehouseFilter}
                              onChange={(event) =>
                                setWarehouseFilter(event.target.value)
                              }
                              className="h-10 w-full appearance-none rounded-md border border-input bg-background/65 px-9 py-2 text-sm shadow-sm outline-none transition-[border-color,box-shadow,background-color] focus:border-ring focus:ring-[3px] focus:ring-ring/35"
                            >
                              {warehouses.map((warehouse) => (
                                <option key={warehouse.id} value={warehouse.id}>
                                  {warehouse.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="px-0 pb-2">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="pl-5">物料</TableHead>
                            <TableHead>仓库 / 库位</TableHead>
                            <TableHead>库存</TableHead>
                            <TableHead>今日收发</TableHead>
                            <TableHead>周转</TableHead>
                            <TableHead className="text-right pr-5">操作</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredInventory.map((item) => (
                            <TableRow
                              key={item.sku}
                              className={cn(compact && "text-xs")}
                            >
                              <TableCell className="pl-5">
                                <div className="font-medium">{item.name}</div>
                                <div className="mt-1 text-xs text-muted-foreground">
                                  {item.sku} · {item.category}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div>{item.warehouse}</div>
                                <div className="mt-1 text-xs text-muted-foreground">
                                  {item.location}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">
                                    {formatNumber(item.stock)}
                                  </span>
                                  <Badge variant={statusBadge(item.status)}>
                                    {item.status}
                                  </Badge>
                                </div>
                                <div className="mt-1 text-xs text-muted-foreground">
                                  安全库存 {item.min}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="text-emerald-700">
                                    入 {item.todayIn}
                                  </span>
                                  <span className="text-slate-300">/</span>
                                  <span className="text-blue-700">
                                    出 {item.todayOut}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="min-w-[120px]">
                                <Progress value={item.turnover} />
                                <div className="mt-1 text-xs text-muted-foreground">
                                  {item.turnover}%
                                </div>
                              </TableCell>
                              <TableCell className="pr-5 text-right">
                                <div className="flex justify-end gap-1.5">
                                  <Button
                                    size="icon"
                                    variant="glass"
                                    title="入库"
                                    onClick={() => adjustStock(item.sku, 12)}
                                  >
                                    <ArrowDownToLine className="size-4" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="glass"
                                    title="出库"
                                    onClick={() => adjustStock(item.sku, -8)}
                                  >
                                    <ArrowUpFromLine className="size-4" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="outline"
                                    title="查看单据"
                                    onClick={() => setSelectedSku(item.sku)}
                                  >
                                    <FileText className="size-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  <div className="space-y-5">
                    <Card>
                      <CardHeader>
                        <CardTitle>模块能力</CardTitle>
                        <CardDescription>{activeModuleItem.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {moduleDetails[activeModule].map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-3 rounded-lg border border-white/70 bg-white/45 p-3"
                          >
                            <CheckCircle2 className="size-4 text-emerald-600" />
                            <span className="text-sm">{item}</span>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>作业队列</CardTitle>
                        <CardDescription>今日高优先级任务</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {operations.map((operation) => (
                          <div key={operation.code} className="space-y-2">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-sm font-medium">
                                  {operation.title}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {operation.code} · {operation.owner}
                                </div>
                              </div>
                              <Badge variant="outline">{operation.time}</Badge>
                            </div>
                            <Progress value={operation.progress} />
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>

              <aside className="space-y-5">
                <div className="warehouse-image relative min-h-[318px] overflow-hidden rounded-xl border border-white/70 shadow-[0_24px_70px_rgba(15,23,42,0.13)]">
                  <div className="absolute inset-x-6 top-8 rounded-lg border border-cyan-200/75 bg-white/30 p-4 text-white shadow-2xl backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">库内态势感知</div>
                        <div className="mt-1 text-xs text-white/78">
                          货架、库位、扫码任务联动
                        </div>
                      </div>
                      <QrCode className="size-5" />
                    </div>
                  </div>
                  <div className="scan-line absolute right-8 left-8 top-24 h-px bg-cyan-200 shadow-[0_0_22px_rgba(103,232,249,0.9)]" />
                  <div className="absolute right-5 bottom-5 left-5 rounded-lg border border-white/50 bg-slate-950/32 p-4 text-white backdrop-blur-md">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <PackageSearch className="size-4" />
                      自动识别 {formatNumber(totals.stock)} 件库存
                    </div>
                    <div className="mt-2 text-xs text-white/76">
                      支持二维码、批次号、序列号、库位码和移动端 PDA 作业。
                    </div>
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>快捷作业</CardTitle>
                    <CardDescription>高频仓储动作入口</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-2">
                    {[
                      { label: "扫码入库", icon: QrCode },
                      { label: "创建波次", icon: Layers3 },
                      { label: "盘点任务", icon: CalendarCheck },
                      { label: "参数设置", icon: Settings2 },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Button
                          key={item.label}
                          variant="glass"
                          className="h-20 flex-col"
                          onClick={() => setLastAction(`${item.label} 已进入待处理`)}
                        >
                          <Icon className="size-5" />
                          {item.label}
                        </Button>
                      );
                    })}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>系统亲和度</CardTitle>
                    <CardDescription>Fluent 2 设计语言落点</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    {[
                      "浅色渐变背景承接 Windows 11 的轻盈感",
                      "亚克力卡片用于承载数据密度较高的业务面板",
                      "150-300ms 的柔和反馈保持系统级稳定感",
                    ].map((item) => (
                      <div key={item} className="flex gap-2">
                        <Command className="mt-0.5 size-4 shrink-0 text-blue-600" />
                        <span className="leading-6 text-muted-foreground">{item}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </aside>
            </div>
          </section>
        </main>
      </div>

      <Sheet open={selectedSku !== null} onOpenChange={(open) => !open && setSelectedSku(null)}>
        <SheetContent>
          {selectedItem ? (
            <>
              <SheetHeader>
                <SheetTitle>{selectedItem.name}</SheetTitle>
                <SheetDescription>
                  {selectedItem.sku} · {selectedItem.warehouse} · {selectedItem.location}
                </SheetDescription>
              </SheetHeader>

              <div className="grid gap-3">
                <div className="rounded-lg border border-white/70 bg-white/52 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-muted-foreground">当前库存</div>
                      <div className="mt-1 text-3xl font-semibold">
                        {formatNumber(selectedItem.stock)}
                      </div>
                    </div>
                    <Badge variant={statusBadge(selectedItem.status)}>
                      {selectedItem.status}
                    </Badge>
                  </div>
                  <Progress
                    value={Math.min(100, (selectedItem.stock / selectedItem.min) * 100)}
                    className="mt-4"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-white/70 bg-white/48 p-3">
                    <div className="text-xs text-muted-foreground">已锁定</div>
                    <div className="mt-1 text-xl font-semibold">
                      {selectedItem.reserved}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/70 bg-white/48 p-3">
                    <div className="text-xs text-muted-foreground">安全库存</div>
                    <div className="mt-1 text-xl font-semibold">
                      {selectedItem.min}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 rounded-lg border border-white/70 bg-white/48 p-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <RefreshCw className="size-4 text-blue-600" />
                    最近流转
                  </div>
                  <div className="grid gap-2 text-sm text-muted-foreground">
                    <div>今日入库：{selectedItem.todayIn} 件</div>
                    <div>今日出库：{selectedItem.todayOut} 件</div>
                    <div>周转指数：{selectedItem.turnover}%</div>
                  </div>
                </div>

                <div className="mt-2 flex gap-2">
                  <Button className="flex-1" onClick={() => adjustStock(selectedItem.sku, 12)}>
                    <ArrowDownToLine className="size-4" />
                    模拟入库
                  </Button>
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={() => adjustStock(selectedItem.sku, -8)}
                  >
                    <ArrowUpFromLine className="size-4" />
                    模拟出库
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
