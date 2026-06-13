document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       SECTION 1: Waterfall Timeline Control (Authority Flow)
       ========================================================================== */
    const timelineItems = document.querySelectorAll('.timeline-item');
    const detailCards = document.querySelectorAll('.detail-card');
    const simulatorCard = document.querySelector('.controls-card');

    timelineItems.forEach(item => {
        item.addEventListener('click', () => {
            const step = item.getAttribute('data-step');
            if (!step) return;

            // Toggle active class on timeline items
            timelineItems.forEach(t => t.classList.remove('active'));
            item.classList.add('active');

            // Toggle active class on detail cards
            detailCards.forEach(card => card.classList.remove('active'));
            const targetCard = document.getElementById(`detail-${step}`);
            if (targetCard) {
                targetCard.classList.add('active');
            }

            // Micro-interaction: If step 2 (전준위) or step 4 (당무위) is clicked, flash the simulator card to show linkage
            if (step === '2' || step === '4') {
                simulatorCard.style.boxShadow = '0 0 25px rgba(0, 245, 212, 0.25)';
                simulatorCard.style.borderColor = 'var(--color-supreme)';
                setTimeout(() => {
                    simulatorCard.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
                    simulatorCard.style.borderColor = 'var(--panel-border)';
                }, 1000);
            }
        });
    });

    /* ==========================================================================
       SECTION 2: Regional Weight Simulator (Vote Counts)
       ========================================================================== */
    
    // Base vote data (Raw Votes)
    const baseVotes = {
        candidateA: {
            capital: 40000,
            yeongnam: 10000,
            others: 15000
        },
        candidateB: {
            capital: 15000,
            yeongnam: 35000,
            others: 10000
        }
    };

    // Weight coefficients per preset option
    const presets = {
        equal: { capital: 1.0, yeongnam: 1.0, others: 1.0 },
        'yeoungnam-15': { capital: 1.0, yeongnam: 1.5, others: 1.0 },
        'yeoungnam-20': { capital: 1.0, yeongnam: 2.0, others: 1.0 },
        'capital-15': { capital: 1.5, yeongnam: 1.0, others: 1.0 },
        balanced: { capital: 1.0, yeongnam: 1.2, others: 1.8 }
    };

    // DOM Elements
    const presetCards = document.querySelectorAll('.preset-option-card');
    
    // Cand A elements
    const scoreAEl = document.getElementById('score-a');
    const segACapital = document.getElementById('seg-a-capital');
    const segAYeongnam = document.getElementById('seg-a-yeongnam');
    const segAOthers = document.getElementById('seg-a-others');
    const barOuterA = document.getElementById('bar-outer-a');

    // Cand B elements
    const scoreBEl = document.getElementById('score-b');
    const segBCapital = document.getElementById('seg-b-capital');
    const segBYeongnam = document.getElementById('seg-b-yeongnam');
    const segBOthers = document.getElementById('seg-b-others');
    const barOuterB = document.getElementById('bar-outer-b');

    // Outcome elements
    const outcomeBox = document.getElementById('outcome-alert-box');
    const outcomeIcon = document.getElementById('outcome-icon-symbol');
    const outcomeTitle = document.getElementById('outcome-winner-title');
    const outcomeDesc = document.getElementById('outcome-winner-desc');

    // Number counting animator helper
    function animateScore(element, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const currentVal = Math.floor(progress * (end - start) + start);
            element.innerText = currentVal.toLocaleString();
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    function calculateAndAnimate(presetKey) {
        const coeff = presets[presetKey];
        if (!coeff) return;

        // 1. Calculate weighted segments
        const A_cap = baseVotes.candidateA.capital * coeff.capital;
        const A_yn = baseVotes.candidateA.yeongnam * coeff.yeongnam;
        const A_oth = baseVotes.candidateA.others * coeff.others;
        const totalA = A_cap + A_yn + A_oth;

        const B_cap = baseVotes.candidateB.capital * coeff.capital;
        const B_yn = baseVotes.candidateB.yeongnam * coeff.yeongnam;
        const B_oth = baseVotes.candidateB.others * coeff.others;
        const totalB = B_cap + B_yn + B_oth;

        // 2. Set absolute scale of the outer bar wrapper relative to the maximum total
        const maxTotal = Math.max(totalA, totalB);
        const scaleA = (totalA / maxTotal) * 100;
        const scaleB = (totalB / maxTotal) * 100;

        barOuterA.style.width = `${scaleA}%`;
        barOuterB.style.width = `${scaleB}%`;

        // 3. Set relative segment widths inside the bar
        segACapital.style.width = `${(A_cap / totalA) * 100}%`;
        segAYeongnam.style.width = `${(A_yn / totalA) * 100}%`;
        segAOthers.style.width = `${(A_oth / totalA) * 100}%`;

        segBCapital.style.width = `${(B_cap / totalB) * 100}%`;
        segBYeongnam.style.width = `${(B_yn / totalB) * 100}%`;
        segBOthers.style.width = `${(B_oth / totalB) * 100}%`;

        // 4. Update the text labels inside segments with weighted vote counts
        segACapital.querySelector('.seg-val').innerText = `${Math.floor(A_cap).toLocaleString()}표`;
        segAYeongnam.querySelector('.seg-val').innerText = `${Math.floor(A_yn).toLocaleString()}표`;
        segAOthers.querySelector('.seg-val').innerText = `${Math.floor(A_oth).toLocaleString()}표`;

        segBCapital.querySelector('.seg-val').innerText = `${Math.floor(B_cap).toLocaleString()}표`;
        segBYeongnam.querySelector('.seg-val').innerText = `${Math.floor(B_yn).toLocaleString()}표`;
        segBOthers.querySelector('.seg-val').innerText = `${Math.floor(B_oth).toLocaleString()}표`;

        // 5. Animate total score numbers
        const currentA = parseInt(scoreAEl.innerText.replace(/,/g, '')) || 0;
        const currentB = parseInt(scoreBEl.innerText.replace(/,/g, '')) || 0;
        animateScore(scoreAEl, currentA, totalA, 600);
        animateScore(scoreBEl, currentB, totalB, 600);

        // 6. Update outcome banner text based on winner
        const diff = Math.abs(totalA - totalB);
        let winnerName, winnerTitleText, winnerDescText, symbol;

        if (totalA > totalB) {
            winnerName = "수도권 후보 A";
            symbol = "👑";
            outcomeBox.style.borderLeftColor = 'var(--color-planner)';
            winnerTitleText = `${winnerName} 당선 확실!`;
            
            if (presetKey === 'equal') {
                winnerDescText = `가중치를 적용하지 않는 기본 균등 반영 룰에 따라, 인구 수가 많은 수도권 지지층을 흡수한 후보 A가 총 65,000표를 획득하여 후보 B(60,000표)를 ${diff.toLocaleString()}표 차이로 제치고 당선됩니다.`;
            } else if (presetKey === 'capital-15') {
                winnerDescText = `수도권 가중치 1.5배 룰 적용으로 후보 A의 득표 기반인 수도권 가치가 증폭되었습니다. 후보 A가 최종 합계 ${totalA.toLocaleString()}표를 쓸어가며 후보 B와 격차를 ${diff.toLocaleString()}표로 크게 벌려 압승을 거둡니다.`;
            } else if (presetKey === 'balanced') {
                winnerDescText = `지역 균형 안배 룰(호남/기타 1.8배, 영남 1.2배)이 발동되었습니다. 영남권 상승세도 만만치 않았지만, 호남·기타 지역에서 확보한 표가 큰 비율로 환산(15,000표 → 27,000표)되면서 후보 A가 ${diff.toLocaleString()}표 차이로 힘겹게 승리를 수성했습니다.`;
            } else {
                winnerDescText = `가중치 비율 조정 하에서도 후보 A가 최종 ${totalA.toLocaleString()}표를 득표해 승리했습니다.`;
            }
        } else if (totalB > totalA) {
            winnerName = "영남권 후보 B";
            symbol = "🔥";
            outcomeBox.style.borderLeftColor = 'var(--color-affairs)';
            winnerTitleText = `${winnerName} 역전 당선!`;

            if (presetKey === 'yeoungnam-15') {
                winnerDescText = `전준위가 제안한 영남 가중치 1.5배 룰이 의결되었습니다. 영남 지역 투표수(35,000표)의 가치가 52,500표로 뻥튀기되면서, 총합 ${totalB.toLocaleString()}표를 확보한 영남 강자 후보 B가 수도권 후보 A를 추월하고 역전당선을 확정 짓습니다.`;
            } else if (presetKey === 'yeoungnam-20') {
                winnerDescText = `영남 가중치를 무려 2.0배로 대폭 격상한 룰이 최종 승인되었습니다. 영남 당원 1표가 수도권 당원 2표 상당으로 평가받아, 후보 B가 영남 몰표(35,000표 → 70,000표)에 힘입어 총합 ${totalB.toLocaleString()}표로 ${diff.toLocaleString()}표 차이의 완벽한 독주 승리를 이뤄냈습니다.`;
            } else {
                winnerDescText = `가중치 변경 룰에 따라 영남권 표심이 강하게 과대대표되면서, 영남 후보 B가 최종 ${totalB.toLocaleString()}표로 승리했습니다.`;
            }
        } else {
            symbol = "🤝";
            outcomeBox.style.borderLeftColor = 'var(--color-gold)';
            winnerTitleText = `초유의 동점 사태!`;
            winnerDescText = `가중치 환산 계산 결과, 두 후보가 정확히 ${totalA.toLocaleString()}표로 비겼습니다. 이 경우 당헌에 따라 별도의 2차 투표(결선 투표) 혹은 연장 규정이 적용됩니다.`;
        }

        outcomeIcon.innerText = symbol;
        outcomeTitle.innerText = winnerTitleText;
        outcomeDesc.innerText = winnerDescText;
    }

    // Add event listeners to preset cards
    presetCards.forEach(card => {
        card.addEventListener('click', () => {
            // Update active preset style
            presetCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            // Trigger calculation
            const presetKey = card.getAttribute('data-preset');
            calculateAndAnimate(presetKey);
        });
    });

    // Initial load
    calculateAndAnimate('equal');
});
