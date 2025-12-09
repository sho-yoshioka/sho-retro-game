// **Feature: super-kiro-world-platformer, Property 5: Particle cleanup on expiration**
// **Validates: Requirements 2.3, 3.4, 4.4**

// This is a Node.js version of the property test for automated execution
// Install fast-check: npm install fast-check

const fc = require('fast-check');

// Particle system implementation (simplified for testing)
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    createParticle(config) {
        const particle = {
            x: config.x || 0,
            y: config.y || 0,
            velocityX: config.velocityX || 0,
            velocityY: config.velocityY || 0,
            lifetime: config.lifetime || 0,
            maxLifetime: config.maxLifetime || 1.0,
            color: config.color || '#790ECB',
            size: config.size || 3,
            opacity: config.opacity || 1,
            rotation: config.rotation || 0,
            rotationSpeed: config.rotationSpeed || 0,
            type: config.type || 'default'
        };
        this.particles.push(particle);
        return particle;
    }

    updateParticles(deltaTime) {
        // Update each particle
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // Update lifetime
            particle.lifetime += deltaTime;
            
            // Remove expired particles
            if (particle.lifetime >= particle.maxLifetime) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // Apply gravity to explosion and confetti particles
            if ((particle.type === 'explosion' || particle.type === 'confetti') && particle.gravity) {
                particle.velocityY += particle.gravity * deltaTime;
            }
            
            // Update position
            particle.x += particle.velocityX * deltaTime;
            particle.y += particle.velocityY * deltaTime;
            
            // Update rotation (for confetti)
            particle.rotation += particle.rotationSpeed * deltaTime;
            
            // Update opacity based on lifetime (fade out)
            const lifetimeRatio = particle.lifetime / particle.maxLifetime;
            
            // Trail particles fade out smoothly
            if (particle.type === 'trail') {
                particle.opacity = 0.8 * (1 - lifetimeRatio);
            } else if (particle.type === 'sparkle') {
                // Sparkle particles twinkle with varying opacity and size
                particle.twinklePhase = (particle.twinklePhase || 0) + deltaTime * 8;
                const twinkle = (Math.sin(particle.twinklePhase) + 1) / 2;
                
                particle.opacity = 0.7 + twinkle * 0.3;
                particle.size = (particle.baseSize || particle.size) * (0.7 + twinkle * 0.6);
                
                if (lifetimeRatio > 0.7) {
                    particle.opacity *= (1 - (lifetimeRatio - 0.7) / 0.3);
                }
            } else if (particle.type === 'confetti') {
                particle.opacity = 1;
            } else {
                particle.opacity = 1 - lifetimeRatio;
            }
        }
    }

    getParticleCount() {
        return this.particles.length;
    }

    clear() {
        this.particles = [];
    }
}

// Property-based test
function runPropertyTest() {
    console.log('Running Property Test: Particle cleanup on expiration');
    console.log('Iterations: 100');
    console.log('');

    const particleTypes = ['trail', 'explosion', 'sparkle', 'confetti'];
    
    // Arbitrary for generating random particles
    const particleArbitrary = fc.record({
        x: fc.double({ min: 0, max: 1000 }),
        y: fc.double({ min: 0, max: 1000 }),
        velocityX: fc.double({ min: -100, max: 100 }),
        velocityY: fc.double({ min: -100, max: 100 }),
        lifetime: fc.double({ min: 0, max: 5 }),
        maxLifetime: fc.double({ min: 0.1, max: 5 }),
        type: fc.constantFrom(...particleTypes),
        size: fc.double({ min: 1, max: 10 }),
        opacity: fc.double({ min: 0, max: 1 })
    });

    // Arbitrary for generating an array of particles
    const particlesArrayArbitrary = fc.array(particleArbitrary, { minLength: 1, maxLength: 50 });

    // Arbitrary for delta time (time step for update)
    const deltaTimeArbitrary = fc.double({ min: 0.001, max: 0.5 });

    try {
        fc.assert(
            fc.property(
                particlesArrayArbitrary,
                deltaTimeArbitrary,
                (particleConfigs, deltaTime) => {
                    // Create a fresh particle system
                    const system = new ParticleSystem();
                    
                    // Create particles from configs
                    const initialParticles = [];
                    for (const config of particleConfigs) {
                        const particle = system.createParticle(config);
                        initialParticles.push({
                            lifetime: particle.lifetime,
                            maxLifetime: particle.maxLifetime,
                            type: particle.type
                        });
                    }
                    
                    const initialCount = system.getParticleCount();
                    
                    // Update particles
                    system.updateParticles(deltaTime);
                    
                    const finalCount = system.getParticleCount();
                    
                    // Count how many particles should have been removed
                    let expectedRemovals = 0;
                    for (const p of initialParticles) {
                        const newLifetime = p.lifetime + deltaTime;
                        if (newLifetime >= p.maxLifetime) {
                            expectedRemovals++;
                        }
                    }
                    
                    const expectedFinalCount = initialCount - expectedRemovals;
                    
                    // Verify that expired particles were removed
                    if (finalCount !== expectedFinalCount) {
                        return false;
                    }
                    
                    // Verify that no remaining particles have exceeded their maxLifetime
                    for (const particle of system.particles) {
                        if (particle.lifetime >= particle.maxLifetime) {
                            return false;
                        }
                    }
                    
                    return true;
                }
            ),
            { numRuns: 100 } // Run 100 iterations as specified in design document
        );

        // Test passed
        console.log('✓ Property Test PASSED');
        console.log('All 100 iterations passed.');
        console.log('Expired particles are correctly removed from the rendering queue.');
        return true;

    } catch (error) {
        // Test failed
        console.log('✗ Property Test FAILED');
        console.log('');
        
        if (error.counterexample) {
            const [particleConfigs, deltaTime] = error.counterexample;
            console.log('Counterexample found:');
            console.log(`  Number of particles: ${particleConfigs.length}`);
            console.log(`  Delta time: ${deltaTime.toFixed(4)}s`);
            console.log('');
            console.log('Sample particles:');
            particleConfigs.slice(0, 3).forEach((p, i) => {
                console.log(`  Particle ${i + 1}: type=${p.type}, lifetime=${p.lifetime.toFixed(3)}s, maxLifetime=${p.maxLifetime.toFixed(3)}s`);
            });
            if (particleConfigs.length > 3) {
                console.log(`  ... and ${particleConfigs.length - 3} more`);
            }
        } else {
            console.log('Error:', error.message);
        }
        
        return false;
    }
}

// Run the test
if (require.main === module) {
    const passed = runPropertyTest();
    process.exit(passed ? 0 : 1);
}

module.exports = { runPropertyTest, ParticleSystem };
