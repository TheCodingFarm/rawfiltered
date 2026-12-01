import './ticker-bar.css';
import TickerBarData from '/src/assets/config/ticker-bar.json';

export default function initTickerBar(){
    //loadTickerContent();
    var tickerContent = document.getElementById('ticker-bar-content');
    tickerContent.innerHTML = '';
    TickerBarData.forEach(item => {
        const span = document.createElement('span');
        span.textContent = item.text;
        tickerContent.appendChild(span);
    });
    TickerBarData.forEach(item => {
        const span = document.createElement('span');
        span.textContent = item.text;
        tickerContent.appendChild(span);
    });
}