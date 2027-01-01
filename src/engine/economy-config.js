// Prices in cents, distances in metres. Tank profiles are [litres, L/100 km].
const economyConfig={
  initial:25000,
  entry:10000,prizes:[50000,25000,10000],
  taxi:{start:1000,km:500,bonus:.5},
  post:{parcel:2000,km:300,star:1000},
  litre:180,presets:[1000,2000],consumption:3,low:.15,
  tanks:{
    small:[45,8],family:[60,10],sports:[65,16],van:[75,12],
    tractor:[150,35],truck:[400,40],bus:[300,35],monster:[120,65]
  }
}
function tankProfile(m){
  if(m.bike||m.horse||m.spider)return
  const type=m.monster?'monster':m.bus?'bus':m.category===2?'tractor':
    m.category===1?'truck':m.i<2?'small':m.i===5||m.i===6?'sports':
    m.i===7||m.i===8?'van':'family'
  ;[m.fuel,m.use]=economyConfig.tanks[type]
}
