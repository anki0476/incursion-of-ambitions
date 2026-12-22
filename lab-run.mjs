// Exercise the visible controls and verify that the trained rover steers for itself.
export async function fly({page,focusTask,snap,checkMistake=false}){
  const station=n=>page.locator('[data-station="'+n+'"]').click()
  const goInside=async name=>{
    await page.waitForSelector('h1:has-text("'+name+'")')
    await page.waitForSelector('#transit',{state:'hidden'})
  }
  await station(0);await goInside('Rover Lab')
  if(snap)await snap('rover-room')
  await station(0);await page.waitForSelector('#gateRow')
  if(snap)await snap('training')
  for(let j=0;j<3;j++){
    await page.waitForSelector('#feedback:has-text("'+j+' / 3")')
    const n=await page.locator('#gateRow .beacon').evaluate(el=>[...el.parentElement.children].indexOf(el))
    if(checkMistake&&j===0){
      await page.keyboard.press('awd'[(n+1)%3])
      await page.waitForSelector('#feedback:has-text("+6 stress")')
    }
    if(j===1)await page.locator('[data-lane="'+n+'"]').click()
    else await page.keyboard.press('awd'[n])
  }
  await page.waitForSelector('#runway',{state:'detached'})
  await station(1);await goInside('Labs Planet')
  await station(1);await page.waitForSelector('#brake',{timeout:30000})
  if(snap)await snap('robotics-test')
  for(let j=0;j<3;j++){
    await page.waitForSelector('#feedback:has-text("'+j+' / 3")')
    await page.waitForSelector('#brake.aligned')
    await page.waitForFunction(()=>{
      const r=document.getElementById('rover').getBoundingClientRect(),g=document.querySelector('#gateRow .beacon').getBoundingClientRect()
      return Math.abs(r.x+r.width/2-g.x-g.width/2)<2
    })
    await page.keyboard.press('Space')
  }
  await page.waitForSelector('#brake',{state:'detached'})
  await station(2);await focusTask()
}
