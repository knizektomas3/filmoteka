import { T, F, useMobile } from "../theme";
import { BilStat, BilCard, BarChart, BarLabels, HBarChart } from "./primitives";

const MONTHS_CZ = ['Led','Úno','Bře','Dub','Kvě','Čer','Čvc','Srp','Zář','Říj','Lis','Pro'];

export function BilanceFilmyTab({ filmy }) {
  const isMobile = useMobile();
  const currentYear = new Date().getFullYear();
  const rated = filmy.filter(f => f.hodnoceni);
  const avg = rated.length ? (rated.reduce((a, f) => a + f.hodnoceni, 0) / rated.length).toFixed(1) : '–';
  const thisYear = filmy.filter(f => f.datum?.startsWith(String(currentYear)));
  const totalMin = filmy.filter(f => f.stopaz).reduce((a, f) => a + (parseInt(f.stopaz) || 0), 0);
  const totalHod = Math.round(totalMin / 60);

  const byYear = {};
  filmy.filter(f => f.datum).forEach(f => { const y = f.datum.slice(0,4); byYear[y]=(byYear[y]||0)+1; });
  const byYearData = Object.keys(byYear).sort().map(y => ({ label: y, value: byYear[y] }));
  const topYear = byYearData.reduce((a, b) => b.value > a.value ? b : a, { value: 0 });

  const monthData = MONTHS_CZ.map(l => ({ label: l, value: 0 }));
  thisYear.forEach(f => { monthData[parseInt(f.datum.slice(5,7))-1].value++; });

  const byPlat = {};
  filmy.forEach(f => { if (f.platforma) byPlat[f.platforma]=(byPlat[f.platforma]||0)+1; });
  const platData = Object.entries(byPlat).sort((a,b)=>b[1]-a[1]).map(([l,v])=>({label:l,value:v}));

  const ratingData = Array.from({length:10},(_,i)=>({ label:String(i+1), value:0 }));
  rated.forEach(f => { ratingData[f.hodnoceni-1].value++; });
  const ratingMode = ratingData.reduce((a, b) => b.value > a.value ? b : a, { value: 0 });

  const byDec = {};
  filmy.filter(f=>f.rok).forEach(f => { const d=Math.floor(parseInt(f.rok)/10)*10; byDec[d]=(byDec[d]||0)+1; });
  const decData = Object.keys(byDec).sort().map(d=>({ label:`${d}s`, value:byDec[d] }));

  const byGenre = {};
  filmy.forEach(f => { (f.zanry??[]).forEach(z => { byGenre[z]=(byGenre[z]||0)+1; }); });
  const genreData = Object.entries(byGenre).sort((a,b)=>b[1]-a[1]).map(([l,v])=>({label:l,value:v}));

  const delkaData = [
    { label: 'do 90 min',   value: filmy.filter(f => f.stopaz && parseInt(f.stopaz) < 90).length },
    { label: '90–120 min',  value: filmy.filter(f => f.stopaz && parseInt(f.stopaz) >= 90 && parseInt(f.stopaz) < 120).length },
    { label: '120–150 min', value: filmy.filter(f => f.stopaz && parseInt(f.stopaz) >= 120 && parseInt(f.stopaz) < 150).length },
    { label: '150+ min',    value: filmy.filter(f => f.stopaz && parseInt(f.stopaz) >= 150).length },
  ].filter(d => d.value > 0);

  return (
    <div>
      {/* Masthead */}
      <div style={{
        display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr auto',
        alignItems: 'flex-end', gap: 32,
        paddingBottom: 24, marginBottom: 32,
        borderBottom: `1px solid ${T.border}`,
      }}>
        <div>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>
            Bilance · Filmy
          </div>
          <h1 style={{ margin: 0, fontFamily: F.sans, fontSize: isMobile ? 26 : 32, fontWeight: 700, color: T.text, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
            Filmy
          </h1>
        </div>
        <div style={{ display: 'flex', gap: isMobile ? 24 : 40, flexWrap: 'wrap' }}>
          <BilStat label="Celkem" value={filmy.length} />
          <BilStat label="Průměr" value={avg} color={T.gold} sub={`modus ${ratingMode.label}`} />
          {totalHod > 0 && <BilStat label="Hodin" value={totalHod} sub={`${totalMin} min`} />}
        </div>
      </div>

      {/* Roky — full width */}
      <div style={{ marginBottom: 40 }}>
        <BilCard title="Zhlédnuto po letech" meta={`${byYearData.length} let · rekord ${topYear.label} · ${topYear.value}`}>
          <BarChart data={byYearData} height={140} accent />
          <BarLabels data={byYearData} />
        </BilCard>
      </div>

      {/* 2-col */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 40, marginBottom: 40 }}>
        <BilCard title={`Měsíce ${currentYear}`} meta={`${thisYear.length} filmů`}>
          <BarChart data={monthData} height={100} />
          <BarLabels data={monthData} />
        </BilCard>
        <BilCard title="Hodnocení" meta={`1–10 · modus ${ratingMode.label}`}>
          <BarChart data={ratingData} height={100} accent />
          <BarLabels data={ratingData} />
        </BilCard>
        <BilCard title="Platformy" meta={`${platData.length} platforem`}>
          <HBarChart data={platData} />
        </BilCard>
        <BilCard title="Žánry" meta={`${genreData.length} žánrů`}>
          <HBarChart data={genreData} />
        </BilCard>
        <BilCard title="Dekády vzniku" meta="rok výroby">
          <HBarChart data={decData} />
        </BilCard>
        {delkaData.length > 0 && <BilCard title="Délka filmů" meta="distribuce stopáže">
          <HBarChart data={delkaData} />
        </BilCard>}
      </div>
    </div>
  );
}

export function BilanceSerialyTab({ serialy }) {
  const isMobile = useMobile();
  const currentYear = new Date().getFullYear();
  const finished = serialy.filter(s => s.konecSledovani);
  const rated = finished.filter(s => s.hodnoceni);
  const avg = rated.length ? (rated.reduce((a, s) => a + s.hodnoceni, 0) / rated.length).toFixed(1) : '–';
  const thisYear = finished.filter(s => s.konecSledovani.startsWith(String(currentYear)));

  const byYear = {};
  finished.forEach(s => { const y = s.konecSledovani.slice(0,4); byYear[y]=(byYear[y]||0)+1; });
  const byYearData = Object.keys(byYear).sort().map(y => ({ label: y, value: byYear[y] }));
  const topYear = byYearData.reduce((a, b) => b.value > a.value ? b : a, { value: 0 });

  const monthData = MONTHS_CZ.map(l => ({ label: l, value: 0 }));
  thisYear.forEach(s => { monthData[parseInt(s.konecSledovani.slice(5,7))-1].value++; });

  const byPlat = {};
  finished.forEach(s => { if (s.platforma) byPlat[s.platforma]=(byPlat[s.platforma]||0)+1; });
  const platData = Object.entries(byPlat).sort((a,b)=>b[1]-a[1]).map(([l,v])=>({label:l,value:v}));

  const ratingData = Array.from({length:10},(_,i)=>({ label:String(i+1), value:0 }));
  rated.forEach(s => { ratingData[s.hodnoceni-1].value++; });
  const ratingMode = ratingData.reduce((a, b) => b.value > a.value ? b : a, { value: 0 });

  const byDec = {};
  finished.filter(s=>s.rok).forEach(s => { const d=Math.floor(parseInt(s.rok)/10)*10; byDec[d]=(byDec[d]||0)+1; });
  const decData = Object.keys(byDec).sort().map(d=>({ label:`${d}s`, value:byDec[d] }));

  const byGenre = {};
  finished.forEach(s => { (s.zanry??[]).forEach(z => { byGenre[z]=(byGenre[z]||0)+1; }); });
  const genreData = Object.entries(byGenre).sort((a,b)=>b[1]-a[1]).map(([l,v])=>({label:l,value:v}));

  const stavCounts = { Dokoukáno: 0, Sleduji: 0, Nedokončeno: 0, Plánuji: 0 };
  serialy.forEach(s => { if (s.stav && stavCounts[s.stav] !== undefined) stavCounts[s.stav]++; });

  // Série distribuce
  const serieCount = { '1': 0, '2': 0, '3–4': 0, '5+': 0 };
  serialy.forEach(s => {
    const n = Array.isArray(s.serie) ? s.serie.length : (s.serie ? 1 : 0);
    if (n === 1) serieCount['1']++;
    else if (n === 2) serieCount['2']++;
    else if (n >= 3 && n <= 4) serieCount['3–4']++;
    else if (n >= 5) serieCount['5+']++;
  });
  const serieData = Object.entries(serieCount).filter(([,v]) => v > 0).map(([l,v]) => ({ label: `${l} série`, value: v }));
  const totalDilu = serialy.reduce((a, s) => a + (parseInt(s.pocetDilu) || 0), 0);

  return (
    <div>
      {/* Masthead */}
      <div style={{
        display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr auto',
        alignItems: 'flex-end', gap: 32,
        paddingBottom: 24, marginBottom: 32,
        borderBottom: `1px solid ${T.border}`,
      }}>
        <div>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 8 }}>
            Bilance · Seriály
          </div>
          <h1 style={{ margin: 0, fontFamily: F.sans, fontSize: isMobile ? 26 : 32, fontWeight: 700, color: T.text, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
            Seriály
          </h1>
        </div>
        <div style={{ display: 'flex', gap: isMobile ? 24 : 40, flexWrap: 'wrap' }}>
          <BilStat label="Celkem" value={serialy.length} />
          <BilStat label="Průměr" value={avg} color={T.gold} sub={`z ${rated.length} hodnocených`} />
          <BilStat label={`Rok ${currentYear}`} value={thisYear.length} />
        </div>
      </div>

      {/* Roky */}
      <div style={{ marginBottom: 40 }}>
        <BilCard title="Zhlédnuto po letech" meta={byYearData.length > 0 ? `rekord ${topYear.label} · ${topYear.value}` : ''}>
          <BarChart data={byYearData} height={140} accent />
          <BarLabels data={byYearData} />
        </BilCard>
      </div>

      {/* 2-col */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 40, marginBottom: 40 }}>
        <BilCard title={`Měsíce ${currentYear}`} meta={`${thisYear.length} seriálů`}>
          <BarChart data={monthData} height={100} />
          <BarLabels data={monthData} />
        </BilCard>
        <BilCard title="Hodnocení" meta={`1–10 · modus ${ratingMode.label}`}>
          <BarChart data={ratingData} height={100} accent />
          <BarLabels data={ratingData} />
        </BilCard>
        <BilCard title="Platformy" meta={`${platData.length} platforem`}>
          <HBarChart data={platData} />
        </BilCard>
        {genreData.length > 0 && <BilCard title="Žánry" meta={`${genreData.length} žánrů`}>
          <HBarChart data={genreData} />
        </BilCard>}
        <BilCard title="Dekády vzniku" meta="rok výroby">
          <HBarChart data={decData} />
        </BilCard>
        {serieData.length > 0 && <BilCard title="Počet sérií" meta={totalDilu > 0 ? `${totalDilu} dílů celkem` : ''}>
          <HBarChart data={serieData} />
        </BilCard>}
      </div>
    </div>
  );
}
