import { useMemo, useState } from 'react'
import './App.css'

const presets = {
  'AI 集群机房短距': { distance: 120, attenuation: 0.35, connectors: 4, splices: 0, tx: 1.5, rx: -7.5, reserve: 3 },
  '园区楼宇互连': { distance: 1800, attenuation: 0.35, connectors: 6, splices: 2, tx: 0.5, rx: -14.5, reserve: 3 },
  '长距数据中心互连': { distance: 10000, attenuation: 0.32, connectors: 8, splices: 4, tx: 3, rx: -18, reserve: 3 },
}

function App() {
  const [scenario, setScenario] = useState('AI 集群机房短距')
  const [form, setForm] = useState(presets['AI 集群机房短距'])
  const result = useMemo(() => {
    const fiberLoss = form.distance / 1000 * form.attenuation
    const connectorLoss = form.connectors * 0.5
    const spliceLoss = form.splices * 0.1
    const totalLoss = fiberLoss + connectorLoss + spliceLoss
    const budget = form.tx - form.rx
    const remaining = budget - totalLoss - form.reserve
    return { fiberLoss, connectorLoss, spliceLoss, totalLoss, budget, remaining, status: remaining >= 3 ? '通过' : remaining >= 0 ? '需复核' : '风险较高' }
  }, [form])
  const update = (key, value) => setForm(current => ({ ...current, [key]: Number(value) }))
  const usePreset = value => { setScenario(value); setForm(presets[value]) }
  const download = () => {
    const text = `# OptiLink Lab｜光互连链路评估摘要\n\n- 场景：${scenario}\n- 距离：${form.distance} m\n- 光纤损耗：${result.fiberLoss.toFixed(2)} dB\n- 连接器损耗：${result.connectorLoss.toFixed(2)} dB\n- 熔接损耗：${result.spliceLoss.toFixed(2)} dB\n- 总链路损耗：${result.totalLoss.toFixed(2)} dB\n- 可用功率预算：${result.budget.toFixed(2)} dB\n- 设计余量：${form.reserve.toFixed(2)} dB\n- 剩余余量：${result.remaining.toFixed(2)} dB\n- 评估结论：${result.status}\n\n> 本结果仅为演示计算，用于需求澄清和测试规划；最终选型以厂商规格书、现场条件与实测结果为准。\n`
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' })); const link = Object.assign(document.createElement('a'), { href:url, download:'optilink-link-budget.md' }); link.click(); URL.revokeObjectURL(url)
  }
  return <main className="shell"><header><div><p className="eyebrow">PORTFOLIO PROJECT · OPTICAL INTERCONNECT</p><h1>OptiLink Lab｜光互连链路预算仿真器</h1><p>把光模块、光纤、连接器与链路损耗转化为可解释的链路余量和测试建议。</p></div><button onClick={download}>导出评估摘要</button></header>
    <div className="notice">项目演示工具：不输出真实厂商报价或指定型号；最终选型须以设备规格书、现场条件和实测结果为准。</div>
    <section className="grid"><div className="panel inputs"><h2>链路参数</h2><label>场景模板<select value={scenario} onChange={e=>usePreset(e.target.value)}>{Object.keys(presets).map(item=><option key={item}>{item}</option>)}</select></label><div className="two"><label>链路距离（m）<input type="number" value={form.distance} onChange={e=>update('distance',e.target.value)}/></label><label>光纤衰减（dB/km）<input type="number" step="0.01" value={form.attenuation} onChange={e=>update('attenuation',e.target.value)}/></label><label>连接器数量<input type="number" value={form.connectors} onChange={e=>update('connectors',e.target.value)}/></label><label>熔接点数量<input type="number" value={form.splices} onChange={e=>update('splices',e.target.value)}/></label><label>发射功率（dBm）<input type="number" step="0.1" value={form.tx} onChange={e=>update('tx',e.target.value)}/></label><label>接收灵敏度（dBm）<input type="number" step="0.1" value={form.rx} onChange={e=>update('rx',e.target.value)}/></label></div><label>设计余量（dB）<input type="number" step="0.1" value={form.reserve} onChange={e=>update('reserve',e.target.value)}/></label></div>
      <div className="panel topology"><div className="topology-head"><h2>链路拓扑</h2><span>{scenario}</span></div><div className="path"><div>交换设备 A<small>发送端</small></div><i></i><div>光模块<small>Tx {form.tx} dBm</small></div><i></i><div>光纤链路<small>{form.distance} m</small></div><i></i><div>光模块<small>Rx {form.rx} dBm</small></div><i></i><div>交换设备 B<small>接收端</small></div></div><div className="formula">总损耗 = 光纤损耗 + 连接器损耗 + 熔接损耗<br/>光纤损耗 = 距离（km）× 衰减系数</div></div></section>
    <section className="metrics"><article><span>可用功率预算</span><strong>{result.budget.toFixed(2)} dB</strong></article><article><span>总链路损耗</span><strong>{result.totalLoss.toFixed(2)} dB</strong></article><article><span>设计余量</span><strong>{form.reserve.toFixed(2)} dB</strong></article><article className={result.remaining < 0 ? 'danger' : result.remaining < 3 ? 'warn' : 'good'}><span>剩余链路余量</span><strong>{result.remaining.toFixed(2)} dB</strong></article></section>
    <section className="panel assessment"><div><p className="eyebrow">ASSESSMENT</p><h2>{result.status}</h2><p>{result.status === '通过' ? '链路余量满足当前演示阈值，可进入接口、距离、兼容性与现场测试确认。' : result.status === '需复核' ? '建议核验连接器数量、光纤实际衰减和设计余量，再决定是否进入试点测试。' : '当前演示参数下余量不足，应重新审视距离、损耗、功率预算或系统架构。'}</p></div><ul><li>确认设备接口与速率匹配</li><li>确认实际布线路径、距离与连接器数量</li><li>确认兼容性、散热和现场测试计划</li></ul></section></main>
}
export default App
