import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRightLeft,
  ArrowUpFromLine,
  BarChart3,
  Bell,
  Boxes,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Filter,
  Home,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  PackageCheck,
  PackagePlus,
  PackageSearch,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Users,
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
import { cn } from "@/lib/utils";

type PageKey =
  | "home"
  | "goods"
  | "flow"
  | "orders"
  | "partners"
  | "analytics"
  | "dashboard"
  | "settings";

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
  amount: number;
  status: "正常" | "偏低" | "冻结" | "待复核";
};

type WarehouseSummary = {
  name: string;
  stock: number;
  amount: number;
  kinds: number;
};

const navItems: Array<{
  key: PageKey;
  label: string;
  icon: typeof Home;
}> = [
  { key: "home", label: "首页", icon: Home },
  { key: "goods", label: "货品管理", icon: PackageSearch },
  { key: "flow", label: "出入库管理", icon: ArrowRightLeft },
  { key: "orders", label: "订单管理", icon: FileText },
  { key: "partners", label: "往来单位", icon: Users },
  { key: "analytics", label: "分析统计", icon: BarChart3 },
  { key: "dashboard", label: "数据看板", icon: LayoutDashboard },
  { key: "settings", label: "系统设置", icon: Settings2 },
];

const warehouses: WarehouseSummary[] = [
  { name: "所有仓库", stock: 4586, amount: 283460, kinds: 10 },
  { name: "3号仓", stock: 547, amount: 12930, kinds: 3 },
  { name: "2号仓", stock: 3250, amount: 151955, kinds: 5 },
  { name: "1号仓", stock: 789, amount: 118575, kinds: 4 },
];

const warehouseOptions = [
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
    amount: 238080,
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
    amount: 2668,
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
    amount: 42504,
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
    amount: 1104,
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
    amount: 58880,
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
    amount: 0,
    status: "冻结",
  },
];

const flowRows = [
  ["IN-20260707-018", "采购入库", "华东一号仓", "已完成", "24", "收货组"],
  ["OUT-20260707-044", "销售出库", "华南智能仓", "复核中", "18", "拣选组"],
  ["TR-20260707-009", "仓间调拨", "西南备件仓", "在途", "42", "运输组"],
  ["CK-20260707-006", "盘点调整", "华东一号仓", "待审核", "6", "盘点组"],
];

const orderRows = [
  ["PO-20260707-102", "采购单", "星河电子", "待审核", "12,930"],
  ["SO-20260707-318", "销售单", "华北门店", "待执行", "28,640"],
  ["PICK-20260707-020", "领用单", "维修中心", "待执行", "4,800"],
  ["RETURN-20260707-011", "销售退货", "杭州网点", "已完成", "1,260"],
];

const partnerRows = [
  ["星河电子", "供应商", "李明", "138****1024", "A级"],
  ["华北门店", "客户", "周倩", "139****2088", "稳定"],
  ["维修中心", "内部部门", "王磊", "137****3310", "高频"],
  ["杭州网点", "客户", "赵莹", "136****4572", "观察"],
];

const quickActions = [
  { label: "添加入库单", icon: PackagePlus, page: "flow" as PageKey },
  { label: "添加出库单", icon: ArrowUpFromLine, page: "flow" as PageKey },
  { label: "添加调拨单", icon: ArrowRightLeft, page: "flow" as PageKey },
  { label: "添加盘点单", icon: ClipboardCheck, page: "flow" as PageKey },
  { label: "添加采购单", icon: ShoppingCart, page: "orders" as PageKey },
  { label: "添加销售单", icon: Truck, page: "orders" as PageKey },
  { label: "添加领用单", icon: FileText, page: "orders" as PageKey },
  { label: "添加往来单位", icon: Building2, page: "partners" as PageKey },
];

function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-CN").format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0,
  }).format(value);
}

function statusBadge(status: InventoryItem["status"] | string) {
  if (status === "正常" || status === "已完成" || status === "稳定") {
    return "success";
  }
  if (status === "偏低" || status === "待复核" || status === "待审核" || status === "在途") {
    return "warning";
  }
  if (status === "复核中" || status === "待执行" || status === "高频") {
    return "info";
  }
  return "destructive";
}

function PageTitle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-normal">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="glass" size="sm">
          <Download className="size-4" />
          导出
        </Button>
        <Button size="sm">
          <Plus className="size-4" />
          新建
        </Button>
      </div>
    </div>
  );
}

function WarehouseOverviewCard({
  warehouse,
  active,
  onClick,
}: {
  warehouse: WarehouseSummary;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      className={cn(
        "min-h-[370px] cursor-pointer border border-white/70 bg-white/75 p-4 shadow-sm backdrop-blur-xl transition-all duration-200 outline-none",
        !active && "hover:shadow-md",
        active &&
          "border-blue-200/80 bg-[linear-gradient(145deg,rgba(255,255,255,0.88),rgba(226,241,255,0.72))] shadow-[inset_3px_0_0_rgba(0,103,192,0.72),inset_0_1px_0_rgba(255,255,255,0.9),0_18px_45px_rgba(0,103,192,0.10)]"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full border transition-colors",
              active
                ? "border-blue-500 bg-blue-600 text-white shadow-sm"
                : "border-slate-300 bg-white"
            )}
          >
            {active ? "✓" : ""}
          </span>
          {warehouse.name}
        </div>
        <div className="text-sm text-blue-700">
          共 {warehouse.kinds} 种货物
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-b pb-5">
        <div className="flex gap-3">
          <Boxes className="mt-1 size-5 text-blue-600" />
          <div>
            <div className="text-xs text-muted-foreground">
              总库存
            </div>
            <div className="text-2xl font-semibold">{formatNumber(warehouse.stock)}</div>
          </div>
        </div>
        <div className="flex gap-3">
          <PackageCheck className="mt-1 size-5 text-blue-600" />
          <div>
            <div className="text-xs text-muted-foreground">
              总金额
            </div>
            <div className="text-2xl font-semibold">{formatNumber(warehouse.amount)}</div>
          </div>
        </div>
      </div>

      {["今日概况", "昨日概况"].map((section) => (
        <div key={section} className="border-b py-5 last:border-b-0">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <Activity className="size-4 text-blue-500" />
            {section}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {["入库", "出库"].map((label) => (
              <div key={label} className="border-r last:border-r-0">
                <Badge variant={label === "入库" ? "success" : "warning"}>{label}</Badge>
                <div className="mt-2 text-2xl font-semibold">0</div>
                <div className="text-xs text-muted-foreground">
                  笔
                </div>
                <div className="text-xs text-muted-foreground">
                  金额 0
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState<PageKey>("home");
  const [activeWarehouse, setActiveWarehouse] = useState<string>("所有仓库");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [compact, setCompact] = useState(true);
  const [inventory, setInventory] = useState(initialInventory);
  const [selectedSku, setSelectedSku] = useState<string | null>(null);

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
    const stock = filteredInventory.reduce((sum, item) => sum + item.stock, 0);
    const reserved = filteredInventory.reduce((sum, item) => sum + item.reserved, 0);
    const amount = filteredInventory.reduce((sum, item) => sum + item.amount, 0);
    const lowCount = filteredInventory.filter((item) => item.stock < item.min).length;

    return {
      amount,
      available: stock - reserved,
      lowCount,
      reserved,
      stock,
      visibleCount: filteredInventory.length,
    };
  }, [filteredInventory]);

  const detailRows = useMemo(() => {
    if (!selectedItem) {
      return [];
    }

    return [
      ["IN-20260707-18", "采购入库", "已完成", selectedItem.todayIn, 0, selectedItem.stock],
      ["OUT-20260707-44", "销售出库", "复核中", 0, selectedItem.todayOut, selectedItem.stock],
      ["TR-20260706-09", "库位调整", "已完成", 0, 0, selectedItem.stock],
    ];
  }, [selectedItem]);

  const adjustStock = (sku: string, delta: number) => {
    setInventory((items) =>
      items.map((item) => {
        if (item.sku !== sku) {
          return item;
        }
        const nextStock = Math.max(0, item.stock + delta);
        return {
          ...item,
          stock: nextStock,
          status: nextStock === 0 ? "冻结" : nextStock < item.min ? "偏低" : "正常",
          todayIn: delta > 0 ? item.todayIn + delta : item.todayIn,
          todayOut: delta < 0 ? item.todayOut + Math.abs(delta) : item.todayOut,
        };
      })
    );
  };

  const renderGoodsPage = () => (
    <div className="space-y-4">
      <PageTitle title="货品管理" description="库存货品、批次、库位和收发明细。" />

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardContent className="grid gap-3 p-4 md:grid-cols-4">
            <div>
              <div className="text-xs text-muted-foreground">总库存数</div>
              <div className="mt-1 text-2xl font-semibold">{formatNumber(totals.stock)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">可用库存</div>
              <div className="mt-1 text-2xl font-semibold text-blue-700">
                {formatNumber(totals.available)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">库存金额</div>
              <div className="mt-1 text-2xl font-semibold">{formatCurrency(totals.amount)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">预警货品</div>
              <div className="mt-1 text-2xl font-semibold text-amber-700">
                {totals.lowCount} 项
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full items-center justify-between gap-3 p-4">
            <div>
              <CardTitle className="text-base">紧凑列表密度</CardTitle>
              <CardDescription className="mt-1">面向高频查询和连续录单场景。</CardDescription>
            </div>
            <Switch checked={compact} onCheckedChange={setCompact} />
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="gap-3 border-b border-white/70 bg-white/38 p-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <CardTitle className="text-base">库存货品</CardTitle>
              <CardDescription>支持仓库筛选、名称搜索、快捷入库和快捷出库。</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm">
                <Plus className="size-4" />
                添加
              </Button>
              <Button variant="glass" size="sm">
                <ArrowDownToLine className="size-4" />
                选中入库
              </Button>
              <Button variant="glass" size="sm">
                <ArrowUpFromLine className="size-4" />
                选中出库
              </Button>
              <Button variant="outline" size="sm">
                <RefreshCw className="size-4" />
                刷新
              </Button>
            </div>
          </div>

          <div className="grid gap-2 lg:grid-cols-[minmax(220px,360px)_220px_120px_minmax(220px,1fr)]">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-9 pl-9"
                placeholder="货品名称、编码、规格型号"
              />
            </div>
            <div className="relative">
              <Filter className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <select
                value={warehouseFilter}
                onChange={(event) => setWarehouseFilter(event.target.value)}
                className="h-9 w-full appearance-none rounded-md border border-input bg-background/65 px-9 py-1 text-sm shadow-sm outline-none"
              >
                {warehouseOptions.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>
            <Button variant="glass" size="sm">
              更多查找
            </Button>
            <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-muted-foreground">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="size-4 rounded border-input" />
                仅显示有库存货品
              </label>
              <Button variant="ghost" size="sm">切换表格</Button>
              <Button variant="ghost" size="sm">列隐藏显示</Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="min-h-[330px] overflow-auto">
            <Table className="min-w-[1280px]">
              <TableHeader>
                <TableRow className="bg-white/52">
                  <TableHead className="w-10 pl-4">
                    <input type="checkbox" className="size-4 rounded border-input" />
                  </TableHead>
                  <TableHead className="w-14">序号</TableHead>
                  <TableHead className="w-24">操作</TableHead>
                  <TableHead>货品编码</TableHead>
                  <TableHead>货品名称 / 规格型号</TableHead>
                  <TableHead>货品类型</TableHead>
                  <TableHead>生产厂商</TableHead>
                  <TableHead>总库存数 / 可用库存</TableHead>
                  <TableHead>库存金额</TableHead>
                  <TableHead>有效期</TableHead>
                  <TableHead>最长在库天数</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInventory.map((item, index) => {
                  const available = Math.max(0, item.stock - item.reserved);
                  return (
                    <TableRow
                      key={item.sku}
                      onClick={() => setSelectedSku(item.sku)}
                      className={cn("cursor-pointer", compact && "text-xs")}
                    >
                      <TableCell className="pl-4">
                        <input type="checkbox" className="size-4 rounded border-input" />
                      </TableCell>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="glass"
                            title="入库"
                            onClick={(event) => {
                              event.stopPropagation();
                              adjustStock(item.sku, 12);
                            }}
                          >
                            <ArrowDownToLine className="size-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="glass"
                            title="出库"
                            onClick={(event) => {
                              event.stopPropagation();
                              adjustStock(item.sku, -8);
                            }}
                          >
                            <ArrowUpFromLine className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-blue-700">{item.sku}</TableCell>
                      <TableCell>
                        <div className="font-medium">{item.name}</div>
                        <div className="mt-1 text-muted-foreground">
                          库位 {item.location} · 安全库存 {item.min}
                        </div>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>冠唐供应链</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{formatNumber(item.stock)}</span>
                          <span className="text-muted-foreground">/</span>
                          <span className="text-blue-700">{formatNumber(available)}</span>
                          <Badge variant={statusBadge(item.status)}>{item.status}</Badge>
                        </div>
                      </TableCell>
                      <TableCell>{formatCurrency(item.amount)}</TableCell>
                      <TableCell>2027-12-31</TableCell>
                      <TableCell>{365 - item.turnover}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/70 bg-white/45 px-3 py-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Button variant="glass" size="sm">上一页</Button>
              <Badge variant="info">1</Badge>
              <Button variant="glass" size="sm">下一页</Button>
              <span>前往</span>
              <Input className="h-8 w-14 text-center" value="1" readOnly />
              <span>页</span>
            </div>
            <div className="flex items-center gap-4">
              <span>共 {filteredInventory.length} 条</span>
              <select className="h-8 rounded-md border border-input bg-background/65 px-2 text-sm">
                <option>8条/页</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/70 bg-white/45 px-3 pt-3 backdrop-blur-xl">
          <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto">
            {["出入库明细", "各仓库存", "货品图片", "原料清单", "附件"].map((tab, index) => (
              <button
                key={tab}
                type="button"
                className={cn(
                  "min-h-9 whitespace-nowrap border-b-2 px-4 text-sm transition-colors",
                  index === 0
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pb-2 text-xs text-muted-foreground">
            <span>当前货品：{selectedItem?.name ?? "未选择"}</span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="min-h-[178px] overflow-auto">
            <Table className="min-w-[980px]">
              <TableHeader>
                <TableRow className="bg-white/52">
                  <TableHead className="pl-4">序号</TableHead>
                  <TableHead>单号</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>单据状态</TableHead>
                  <TableHead>入库数量</TableHead>
                  <TableHead>出库数量</TableHead>
                  <TableHead>库存数</TableHead>
                  <TableHead>部门</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detailRows.map((row, index) => (
                  <TableRow key={row[0].toString()} className={cn(compact && "text-xs")}>
                    <TableCell className="pl-4">{index + 1}</TableCell>
                    <TableCell className="font-medium text-blue-700">{row[0]}</TableCell>
                    <TableCell>{row[1]}</TableCell>
                    <TableCell>
                      <Badge variant={statusBadge(row[2].toString())}>{row[2]}</Badge>
                    </TableCell>
                    <TableCell>{row[3]}</TableCell>
                    <TableCell>{row[4]}</TableCell>
                    <TableCell>{row[5]}</TableCell>
                    <TableCell>仓储运营部</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderHomePage = () => (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">仓库概况</h1>
          <Button variant="ghost" size="sm" onClick={() => setActivePage("goods")}>
            查看更多
          </Button>
        </div>
        <div className="grid gap-3 xl:grid-cols-4">
          {warehouses.map((warehouse) => (
            <WarehouseOverviewCard
              key={warehouse.name}
              warehouse={warehouse}
              active={activeWarehouse === warehouse.name}
              onClick={() => setActiveWarehouse(warehouse.name)}
            />
          ))}
        </div>

        <h2 className="text-lg font-semibold">货品相关</h2>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="min-h-[264px]">
            <CardHeader className="flex-row items-center gap-4">
              <CardTitle className="text-base">类型分布</CardTitle>
              <select className="h-8 rounded-md border border-input bg-background/65 px-3 text-sm">
                <option>数量占比</option>
                <option>金额占比</option>
              </select>
              <CardDescription>
                库存总量：
                <span className="font-semibold text-foreground">{formatNumber(totals.stock)}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-[1fr_220px]">
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="size-3 rounded-sm bg-blue-500" />
                  家装建材：{formatNumber(totals.stock)}
                </div>
              </div>
              <div className="relative mx-auto size-36 rounded-full bg-[conic-gradient(#6b94f8_0_100%,#e8eefc_0)]">
                <div className="absolute inset-8 flex items-center justify-center rounded-full bg-white text-sm">
                  数量占比
                </div>
                <div className="absolute -right-4 bottom-0 text-blue-600">100%</div>
              </div>
            </CardContent>
          </Card>

          <Card className="min-h-[264px]">
            <CardHeader>
              <CardTitle className="text-base">预警信息</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 md:grid-cols-2">
              {[
                ["库存预警", "0", "高于上限", "#46c28f"],
                ["库存预警", "0", "低于下限", "#ff6b6b"],
                ["库存周期预警", "0", "有效期50%预警", "#46c28f"],
                ["库存周期预警", "0", "有效期100%预警", "#ff8a6b"],
              ].map(([title, value, label, color]) => (
                <div key={`${title}-${label}`} className="flex items-center gap-3">
                  <div
                    className="flex size-14 items-center justify-center rounded-full bg-slate-100 text-lg font-semibold"
                    style={{ color }}
                  >
                    {value}
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">{title}</div>
                    <div className="text-sm font-medium">{label}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">货品出库活跃分析（全部类型）</CardTitle>
              <CardDescription>
                单个类型的出库货品总数 / 所有类型货品总数 = 单个类型货品出库活跃度
              </CardDescription>
            </div>
            <div className="flex gap-1">
              {["近一月", "近半年", "近一年"].map((item, index) => (
                <Button key={item} variant={index === 0 ? "default" : "glass"} size="sm">
                  {item}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-4">
            {[
              ["耗材", 68, "bg-emerald-500"],
              ["设备", 52, "bg-slate-500"],
              ["容器", 46, "bg-indigo-500"],
              ["备件", 35, "bg-amber-500"],
            ].map(([label, value, color]) => (
              <div key={label.toString()} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className={cn("h-full rounded-full", color.toString())} style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-4">
        <Card>
          <CardContent className="flex items-center justify-between gap-4 p-5">
            <div>
              <CardTitle className="text-lg">遇到问题了？</CardTitle>
              <CardDescription className="mt-2">这里有操作视频教程哦</CardDescription>
              <Button className="mt-4" size="sm">立即查看</Button>
            </div>
            <div className="flex size-24 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <ShieldCheck className="size-10" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">常用功能</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-5">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActivePage(item.page)}
                  className="flex flex-col items-center gap-2 rounded-lg p-2 text-sm hover:bg-blue-50"
                >
                  <span className="flex size-9 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                    <Icon className="size-5" />
                  </span>
                  {item.label}
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">待办事项</CardTitle>
            <CardDescription>
              待执行采购单、销售单包含“部分执行”和“待执行”两种状态。
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {[
              ["待审核", "采购单", 1],
              ["待执行", "采购单", 0],
              ["待审核", "销售单", 0],
              ["待执行", "销售单", 0],
              ["待审核", "领用单", 1],
              ["待执行", "领用单", 1],
              ["待审核", "采购退货", 0],
              ["待执行", "采购退货", 0],
            ].map(([group, label, count]) => (
              <button
                key={`${group}-${label}`}
                type="button"
                onClick={() => setActivePage("orders")}
                className="flex items-center justify-between rounded-md bg-blue-50 px-3 py-2 text-sm hover:bg-blue-100"
              >
                <span className="flex items-center gap-2">
                  <FileText className="size-4 text-blue-600" />
                  {label}
                </span>
                <span className="font-semibold">{count}</span>
              </button>
            ))}
          </CardContent>
        </Card>
      </aside>
    </div>
  );

  const renderTablePage = ({
    description,
    rows,
    title,
  }: {
    description: string;
    rows: string[][];
    title: string;
  }) => (
    <div className="space-y-4">
      <PageTitle title={title} description={description} />
      <div className="grid gap-3 md:grid-cols-4">
        {[
          ["待审核", "3"],
          ["待执行", "7"],
          ["本月完成", "124"],
          ["异常预警", "2"],
        ].map(([label, value]) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className="mt-2 text-2xl font-semibold">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">{title}列表</CardTitle>
              <CardDescription>支持查询、筛选、审核和导出。</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button size="sm">
                <Plus className="size-4" />
                新增
              </Button>
              <Button variant="glass" size="sm">
                <RefreshCw className="size-4" />
                刷新
              </Button>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-[320px_180px_1fr]">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="搜索单号、单位或状态" />
            </div>
            <select className="h-10 rounded-md border border-input bg-background/65 px-3 text-sm">
              <option>全部状态</option>
              <option>待审核</option>
              <option>待执行</option>
              <option>已完成</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">单号 / 名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>仓库 / 联系人</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>数量 / 金额</TableHead>
                <TableHead className="text-right pr-5">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row[0]}>
                  <TableCell className="pl-5 font-medium text-blue-700">{row[0]}</TableCell>
                  <TableCell>{row[1]}</TableCell>
                  <TableCell>{row[2]}</TableCell>
                  <TableCell>
                    <Badge variant={statusBadge(row[3])}>{row[3]}</Badge>
                  </TableCell>
                  <TableCell>{row[4]}</TableCell>
                  <TableCell className="pr-5 text-right">
                    <Button variant="ghost" size="sm">查看</Button>
                    <Button variant="glass" size="sm">处理</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalyticsPage = () => (
    <div className="space-y-4">
      <PageTitle title="分析统计" description="库存周转、出库活跃度、供应履约和成本趋势。" />
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          ["库存周转率", 82, "较上月 +6%"],
          ["出库活跃度", 68, "耗材最高"],
          ["采购准时率", 94, "供应链稳定"],
        ].map(([label, value, note]) => (
          <Card key={label.toString()}>
            <CardHeader>
              <CardTitle className="text-base">{label}</CardTitle>
              <CardDescription>{note}</CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={Number(value)} />
              <div className="mt-3 text-3xl font-semibold">{value}%</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">月度收发存趋势</CardTitle>
          <CardDescription>以柱状高度展示近 6 个月业务量。</CardDescription>
        </CardHeader>
        <CardContent className="flex h-72 items-end gap-5">
          {[52, 64, 46, 80, 72, 92].map((value, index) => (
            <div key={value} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-blue-600 to-cyan-400"
                style={{ height: `${value * 2}px` }}
              />
              <span className="text-xs text-muted-foreground">{index + 1}月</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );

  const renderDashboardPage = () => (
    <div className="space-y-4">
      <PageTitle title="数据看板" description="用于大屏展示的仓储实时运营视图。" />
      <div className="grid gap-4 lg:grid-cols-4">
        {[
          ["在线仓库", "4"],
          ["今日入库", "0"],
          ["今日出库", "0"],
          ["预警事项", "3"],
        ].map(([label, value]) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="text-sm text-muted-foreground">{label}</div>
              <div className="mt-3 text-4xl font-semibold">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="warehouse-image min-h-[420px]" />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">实时任务流</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {flowRows.map((row) => (
              <div key={row[0]} className="rounded-lg border border-white/70 bg-white/50 p-3">
                <div className="font-medium">{row[1]}</div>
                <div className="mt-1 text-xs text-muted-foreground">{row[0]} · {row[2]}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderSettingsPage = () => (
    <div className="space-y-4">
      <PageTitle title="系统设置" description="角色权限、编码规则、仓库参数和消息提醒。" />
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { title: "权限角色", desc: "管理用户、角色和菜单权限", icon: LockKeyhole },
          { title: "仓库参数", desc: "配置库区、库位、批次和条码规则", icon: Warehouse },
          { title: "预警规则", desc: "配置库存上下限和有效期提醒", icon: Bell },
          { title: "单据规则", desc: "维护入库、出库、调拨审批流程", icon: FileText },
          { title: "系统安全", desc: "登录策略、审计日志和数据备份", icon: ShieldCheck },
          { title: "打印模板", desc: "维护标签、单据和报表模板", icon: QrCode },
        ].map((item) => {
          const Icon = item.icon;
          return (
          <Card key={item.title}>
            <CardContent className="flex items-start gap-4 p-5">
              <span className="flex size-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <Icon className="size-5" />
              </span>
              <div>
                <CardTitle className="text-base">{item.title}</CardTitle>
                <CardDescription className="mt-2">{item.desc}</CardDescription>
              </div>
            </CardContent>
          </Card>
        );
        })}
      </div>
    </div>
  );

  const renderPage = () => {
    if (activePage === "home") {
      return renderHomePage();
    }
    if (activePage === "goods") {
      return renderGoodsPage();
    }
    if (activePage === "flow") {
      return renderTablePage({
        description: "入库、出库、调拨、盘点统一处理。",
        rows: flowRows,
        title: "出入库管理",
      });
    }
    if (activePage === "orders") {
      return renderTablePage({
        description: "采购单、销售单、领用单和退货单协同处理。",
        rows: orderRows,
        title: "订单管理",
      });
    }
    if (activePage === "partners") {
      return renderTablePage({
        description: "供应商、客户和内部部门统一维护。",
        rows: partnerRows,
        title: "往来单位",
      });
    }
    if (activePage === "analytics") {
      return renderAnalyticsPage();
    }
    if (activePage === "dashboard") {
      return renderDashboardPage();
    }
    return renderSettingsPage();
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
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActivePage(item.key)}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm transition-[background-color,box-shadow,color,transform] duration-200",
                    active
                      ? "bg-white/76 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_24px_rgba(0,103,192,0.12)]"
                      : "text-slate-600 hover:bg-white/48 hover:text-slate-900"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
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
                    <Warehouse className="size-3.5 text-blue-600" />
                    仓储云服务 · Fluent 2 演示
                  </div>
                  <h1 className="mt-1 text-xl font-semibold tracking-normal md:text-2xl">
                    {navItems.find((item) => item.key === activePage)?.label}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="glass" size="sm">
                  标准版
                </Button>
                <Button variant="glass" size="sm">
                  admin
                </Button>
              </div>
            </div>
          </header>

          <section className="px-4 py-5 md:px-7 md:py-7">{renderPage()}</section>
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
                    <div className="mt-1 text-xl font-semibold">{selectedItem.reserved}</div>
                  </div>
                  <div className="rounded-lg border border-white/70 bg-white/48 p-3">
                    <div className="text-xs text-muted-foreground">安全库存</div>
                    <div className="mt-1 text-xl font-semibold">{selectedItem.min}</div>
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
