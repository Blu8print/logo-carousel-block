import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

import './style.scss';
import {
    useBlockProps,
    InspectorControls,
    MediaUpload,
    MediaUploadCheck
} from '@wordpress/block-editor';
import {
    PanelBody,
    Button,
    ToggleControl,
    RangeControl,
    TextControl,
    SelectControl
} from '@wordpress/components';
import { useState } from '@wordpress/element';

import metadata from './block.json';

const LogoItem = ({ logo, index, logoHeight, onRemove, isEditor = false, hoverEffect = 'scale' }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div
            className={`lcb-logo-item ${isEditor ? 'lcb-editor-item' : ''} ${logo.link ? 'has-link' : ''} hover-${hoverEffect}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div
                className="lcb-logo-image"
                style={{ height: `${logoHeight}px` }}
            >
                <img
                    src={logo.url}
                    alt={logo.alt || ''}
                    loading="lazy"
                />
                {isEditor && logo.link && (
                    <div className="lcb-link-indicator" title={__('This logo has a link', 'logo-carousel-block')}>
                        🔗
                    </div>
                )}
                {isEditor && isHovered && (
                    <div className="lcb-logo-controls">
                        <Button
                            onClick={() => onRemove(index)}
                            className="lcb-remove-logo"
                            variant="secondary"
                            size="small"
                            icon="no-alt"
                            isDestructive
                            title={__('Remove Logo', 'logo-carousel-block')}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

const Edit = ({ attributes, setAttributes }) => {
    const { logos, autoScroll, scrollSpeed, logosPerView, logoHeight, hoverEffect } = attributes;
    const [activeDevice, setActiveDevice] = useState('desktop');

    const blockProps = useBlockProps();

    const handleLogoSelect = (newLogos) => {
        const logoData = newLogos.map(logo => ({
            id: logo.id,
            url: logo.url,
            alt: logo.alt || '',
            link: ''
        }));
        setAttributes({ logos: logoData });
    };

    const handleLogoRemove = (indexToRemove) => {
        const filteredLogos = logos.filter((_, index) => index !== indexToRemove);
        setAttributes({ logos: filteredLogos });
    };

    const handleLogoUpdate = (index, property, value) => {
        const updatedLogos = [...logos];
        updatedLogos[index][property] = value;
        setAttributes({ logos: updatedLogos });
    };

    const deviceOptions = [
        { key: 'desktop', label: __('Desktop', 'logo-carousel-block'), icon: '🖥️' },
        { key: 'tablet', label: __('Tablet', 'logo-carousel-block'), icon: '📱' },
        { key: 'mobile', label: __('Mobile', 'logo-carousel-block'), icon: '📱' }
    ];

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Logo Settings', 'logo-carousel-block')} initialOpen={true}>
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={handleLogoSelect}
                            allowedTypes={['image']}
                            multiple={true}
                            gallery={true}
                            value={logos.map(logo => logo.id)}
                            render={({ open }) => (
                                <Button
                                    onClick={open}
                                    variant={logos.length === 0 ? 'primary' : 'secondary'}
                                    style={{ marginBottom: '16px' }}
                                >
                                    {logos.length === 0
                                        ? __('Select Logos', 'logo-carousel-block')
                                        : __('Edit Logos', 'logo-carousel-block')
                                    }
                                </Button>
                            )}
                        />
                    </MediaUploadCheck>

                    <RangeControl
                        label={__('Logo Height (px)', 'logo-carousel-block')}
                        value={logoHeight}
                        onChange={(value) => setAttributes({ logoHeight: value })}
                        min={40}
                        max={200}
                    />

                    <SelectControl
                        label={__('Hover Effect', 'logo-carousel-block')}
                        value={hoverEffect}
                        onChange={(value) => setAttributes({ hoverEffect: value })}
                        options={[
                            { label: __('None', 'logo-carousel-block'), value: 'none' },
                            { label: __('Scale', 'logo-carousel-block'), value: 'scale' },
                            { label: __('Fade', 'logo-carousel-block'), value: 'fade' },
                            { label: __('Brighten', 'logo-carousel-block'), value: 'brighten' }
                        ]}
                        help={__('Choose hover animation for logos', 'logo-carousel-block')}
                    />
                </PanelBody>

                <PanelBody title={__('Responsive Settings', 'logo-carousel-block')} initialOpen={false}>
                    <div style={{ display: 'flex', marginBottom: '16px' }}>
                        {deviceOptions.map(device => (
                            <Button
                                key={device.key}
                                onClick={() => setActiveDevice(device.key)}
                                variant={activeDevice === device.key ? 'primary' : 'secondary'}
                                style={{ marginRight: '8px', fontSize: '12px' }}
                            >
                                {device.icon} {device.label}
                            </Button>
                        ))}
                    </div>

                    <RangeControl
                        label={__(`Logos per View (${activeDevice})`, 'logo-carousel-block')}
                        value={logosPerView[activeDevice]}
                        onChange={(value) => setAttributes({
                            logosPerView: { ...logosPerView, [activeDevice]: value }
                        })}
                        min={1}
                        max={8}
                    />
                </PanelBody>

                <PanelBody title={__('Scroll Settings', 'logo-carousel-block')} initialOpen={false}>
                    <ToggleControl
                        label={__('Auto Scroll', 'logo-carousel-block')}
                        checked={autoScroll}
                        onChange={(value) => setAttributes({ autoScroll: value })}
                    />

                    {autoScroll && (
                        <RangeControl
                            label={__('Scroll Speed', 'logo-carousel-block')}
                            value={scrollSpeed}
                            onChange={(value) => setAttributes({ scrollSpeed: value })}
                            min={10}
                            max={100}
                        />
                    )}
                </PanelBody>

                {logos.length > 0 && (
                    <PanelBody title={__('Logo Links', 'logo-carousel-block')} initialOpen={false}>
                        <p style={{ marginBottom: '16px', fontSize: '13px', color: '#666' }}>
                            {__('Add URLs to make your logos clickable:', 'logo-carousel-block')}
                        </p>
                        {logos.map((logo, index) => (
                            <div
                                key={logo.id || index}
                                style={{
                                    marginBottom: '16px',
                                    padding: '12px',
                                    border: '1px solid #ddd',
                                    borderRadius: '4px',
                                    backgroundColor: '#f9f9f9'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginBottom: '8px'
                                }}>
                                    <img
                                        src={logo.url}
                                        alt={logo.alt || ''}
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            objectFit: 'contain',
                                            marginRight: '12px',
                                            border: '1px solid #ddd',
                                            borderRadius: '2px'
                                        }}
                                    />
                                    <strong style={{ fontSize: '14px' }}>
                                        {logo.alt || `Logo ${index + 1}`}
                                    </strong>
                                </div>
                                <TextControl
                                    label={__('Link URL', 'logo-carousel-block')}
                                    value={logo.link || ''}
                                    onChange={(url) => handleLogoUpdate(index, 'link', url)}
                                    placeholder={__('https://example.com', 'logo-carousel-block')}
                                    type="url"
                                />
                            </div>
                        ))}
                    </PanelBody>
                )}
            </InspectorControls>

            <div {...blockProps}>
                {logos.length === 0 ? (
                    <div className="lcb-placeholder">
                        <MediaUploadCheck>
                            <MediaUpload
                                onSelect={handleLogoSelect}
                                allowedTypes={['image']}
                                multiple={true}
                                gallery={true}
                                render={({ open }) => (
                                    <Button
                                        onClick={open}
                                        variant="primary"
                                        size="large"
                                    >
                                        {__('Add Logos', 'logo-carousel-block')}
                                    </Button>
                                )}
                            />
                        </MediaUploadCheck>
                        <p>{__('Select multiple images to create your logo carousel', 'logo-carousel-block')}</p>
                    </div>
                ) : (
                    <div className="lcb-scroller-wrapper">
                        <div className="lcb-container">
                            <div className="lcb-track">
                                {logos.map((logo, index) => (
                                    <LogoItem
                                        key={logo.id || index}
                                        logo={logo}
                                        index={index}
                                        logoHeight={logoHeight}
                                        onRemove={handleLogoRemove}
                                        isEditor={true}
                                        hoverEffect={hoverEffect}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

const Save = ({ attributes }) => {
    const { logos, autoScroll, scrollSpeed, logosPerView, logoHeight, hoverEffect } = attributes;

    if (!logos || logos.length === 0) return null;

    const blockProps = useBlockProps.save();

    return (
        <div {...blockProps}>
            <div className="lcb-scroller-wrapper">
                <div
                    className="lcb-container"
                    data-auto-scroll={autoScroll}
                    data-scroll-speed={scrollSpeed}
                    data-logos-desktop={logosPerView.desktop}
                    data-logos-tablet={logosPerView.tablet}
                    data-logos-mobile={logosPerView.mobile}
                >
                    <div className="lcb-track">
                        {logos.map((logo, index) => (
                            <div key={logo.id || index} className={`lcb-logo-item ${logo.link ? 'has-link' : ''} hover-${hoverEffect}`}>
                                <div
                                    className="lcb-logo-image"
                                    style={{ height: `${logoHeight}px` }}
                                >
                                    {logo.link ? (
                                        <a
                                            href={logo.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={logo.alt ? `${logo.alt} - ${__('Opens in new tab', 'logo-carousel-block')}` : __('Logo link - Opens in new tab', 'logo-carousel-block')}
                                        >
                                            <img
                                                src={logo.url}
                                                alt={logo.alt || ''}
                                                loading="lazy"
                                            />
                                        </a>
                                    ) : (
                                        <img
                                            src={logo.url}
                                            alt={logo.alt || ''}
                                            loading="lazy"
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

registerBlockType(metadata.name, {
    edit: Edit,
    save: Save,
});
